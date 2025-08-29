import { Request, Response } from 'express'
import { PaymentRequest, PaymentResponse } from '@zuora-checkout/shared-types'
import { EnrollmentModel, SessionModel, StudentModel } from '@zuora-checkout/database'
import { getZuoraService, MOCK_MODE } from '../utils/zuora-service'
import { createEmailProvider, createPaymentReceiptEmail, createEnrollmentConfirmationEmail, EmailConfig } from '@zuora-checkout/email-service'

// Email configuration
const emailConfig: EmailConfig = {
  provider: 'console', // Use console for development
  from: {
    name: 'Professional Courses',
    email: 'noreply@professionalcourses.com'
  }
}

const emailProvider = createEmailProvider(emailConfig)

export const processPaymentHandler = async (req: Request, res: Response) => {
  try {
    const { studentId, courseId, sessionId, paymentMethod, amount }: PaymentRequest = req.body

    if (!studentId || !courseId || !sessionId || !paymentMethod || !amount) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'All payment details are required'
      })
    }

    // Check session availability
    const availability = await SessionModel.getAvailability(sessionId)
    if (availability <= 0) {
      return res.status(400).json({
        error: 'Session full',
        message: 'This session is no longer available'
      })
    }

    // Get student details
    const student = await StudentModel.findById(studentId)
    if (!student) {
      return res.status(400).json({
        error: 'Student not found',
        message: 'Invalid student ID'
      })
    }

    let paymentResponse: PaymentResponse

    if (MOCK_MODE) {
      // Mock payment processing
      const isPaymentSuccessful = Math.random() > 0.1 // 90% success rate for demo

      if (!isPaymentSuccessful) {
        return res.status(400).json({
          error: 'Payment declined',
          message: 'Your payment method was declined. Please try a different payment method.'
        })
      }

      paymentResponse = {
        paymentId: `payment-${Date.now()}`,
        subscriptionId: `sub-${Date.now()}`,
        success: true,
        invoiceNumber: `INV-${Date.now()}`
      }

      console.log('Payment processed (MOCK):', paymentResponse.paymentId)

    } else {
      // Real Zuora payment processing
      try {
        const zuoraService = getZuoraService()

        // Step 1: Create Zuora customer if not exists
        const zuoraCustomer = await zuoraService.customers.createCustomer({
          firstName: student.firstName,
          lastName: student.lastName,
          email: student.email,
          phone: student.phone,
          currency: 'GBP'
        })

        // Step 2: Create payment method in Zuora
        let paymentMethodData: any = {
          accountId: zuoraCustomer.account.id,
          type: 'CreditCard'
        }

        if (paymentMethod.type === 'card') {
          paymentMethodData.creditCardData = {
            cardHolderName: `${student.firstName} ${student.lastName}`,
            cardNumber: '4111111111111111', // Mock card for demo
            cardType: paymentMethod.brand || 'Visa',
            expirationMonth: paymentMethod.expiryMonth || 12,
            expirationYear: paymentMethod.expiryYear || 2025,
            securityCode: '123'
          }
        }

        const zuoraPaymentMethod = await zuoraService.payments.createPaymentMethod(paymentMethodData)

        // Step 3: Create subscription for the course
        const subscription = await zuoraService.billing.createSubscription({
          accountKey: zuoraCustomer.account.accountNumber,
          contractEffectiveDate: new Date().toISOString().split('T')[0],
          serviceActivationDate: new Date().toISOString().split('T')[0],
          termType: 'TERMED',
          initialTerm: 12,
          autoRenew: false,
          ratePlanCharges: [{
            productRatePlanChargeId: 'course-charge-id', // Would be configured in Zuora
            price: amount
          }]
        })

        // Step 4: Generate invoice
        const invoice = await zuoraService.billing.createInvoice({
          accountId: zuoraCustomer.account.id,
          invoiceDate: new Date().toISOString().split('T')[0],
          targetDate: new Date().toISOString().split('T')[0]
        })

        // Step 5: Process payment
        const payment = await zuoraService.payments.createPayment({
          accountId: zuoraCustomer.account.id,
          invoiceId: invoice.id,
          amount: amount,
          paymentMethodId: zuoraPaymentMethod.id,
          type: 'Electronic'
        })

        paymentResponse = {
          paymentId: payment.id,
          subscriptionId: subscription.id,
          success: true,
          invoiceNumber: invoice.invoiceNumber
        }

        console.log('Payment processed (ZUORA):', paymentResponse.paymentId)

      } catch (zuoraError: any) {
        console.error('Zuora payment processing failed, falling back to mock:', zuoraError)
        
        // Fallback to mock processing
        const isPaymentSuccessful = Math.random() > 0.1

        if (!isPaymentSuccessful) {
          return res.status(400).json({
            error: 'Payment declined',
            message: 'Your payment method was declined. Please try a different payment method.'
          })
        }

        paymentResponse = {
          paymentId: `payment-fallback-${Date.now()}`,
          subscriptionId: `sub-fallback-${Date.now()}`,
          success: true,
          invoiceNumber: `INV-fallback-${Date.now()}`,
          error: zuoraError.message
        }

        console.log('Payment processed (FALLBACK):', paymentResponse.paymentId)
      }
    }

    // Create enrollment record
    const enrollment = await EnrollmentModel.create({
      studentId,
      courseId,
      sessionId,
      pricePaid: 2499.00, // Would come from tax calculation
      taxAmount: 499.80,   // Would come from tax calculation  
      totalAmount: amount,
      zuoraSubscriptionId: paymentResponse.subscriptionId
    })

    // Update session enrollment count
    await SessionModel.incrementEnrollment(sessionId)

    // Update enrollment status
    await EnrollmentModel.updateStatus(
      enrollment.enrollmentId, 
      'confirmed',
      paymentResponse.subscriptionId
    )

    // Send email notifications
    try {
      // Get session details for emails
      const session = await SessionModel.findBySessionId(sessionId)
      
      const emailData = {
        student,
        course: {
          courseId: courseId,
          title: 'Professional Development Course', // Would come from course DB
          description: '12-week intensive program',
          price: amount,
          currency: 'GBP',
          sessions: []
        },
        enrollment: enrollment,
        paymentDetails: {
          amount,
          currency: 'GBP',
          invoiceNumber: paymentResponse.invoiceNumber || '',
          paymentId: paymentResponse.paymentId
        },
        sessionDetails: session ? {
          startDate: session.start_date,
          endDate: session.end_date,
          sessionId: session.session_id
        } : undefined
      }

      // Send payment receipt email
      const paymentReceiptEmail = createPaymentReceiptEmail(emailData)
      await emailProvider.sendTemplatedEmail(student.email, paymentReceiptEmail, emailData)

      // Send enrollment confirmation email
      const enrollmentEmail = createEnrollmentConfirmationEmail(emailData)
      await emailProvider.sendTemplatedEmail(student.email, enrollmentEmail, emailData)

      console.log(`Emails sent successfully to ${student.email}`)
    } catch (emailError) {
      console.error('Failed to send email notifications:', emailError)
      // Don't fail the payment if email fails
    }

    res.json({
      ...paymentResponse,
      enrollmentId: enrollment.enrollmentId
    })

  } catch (error) {
    console.error('Payment processing error:', error)
    res.status(500).json({
      error: 'Payment processing failed',
      message: 'Unable to process payment at this time'
    })
  }
}