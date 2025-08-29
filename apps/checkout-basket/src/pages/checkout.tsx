import React, { useContext, useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { CheckoutAppContext } from '@/pages/_app'
import StudentForm from '@/components/StudentForm'
import PricingSummary from '@/components/PricingSummary'
import PaymentForm from '@/components/PaymentForm'

export default function CheckoutPage() {
  const { basket, student, setStudent } = useContext(CheckoutAppContext)
  const router = useRouter()
  const [step, setStep] = useState<'student' | 'payment'>('student')
  const [taxCalculation, setTaxCalculation] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Redirect if basket is empty
    if (basket.length === 0) {
      router.push('/basket')
      return
    }

    // If student already exists, skip to payment
    if (student) {
      setStep('payment')
    }
  }, [basket, student, router])

  const handleStudentSubmit = async (studentData: any) => {
    setIsLoading(true)
    try {
      // Register student
      const response = await fetch('http://localhost:3002/api/students/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(studentData),
      })

      if (!response.ok) {
        throw new Error('Failed to register student')
      }

      const result = await response.json()
      setStudent(result.student)

      // Calculate tax
      await calculateTax(studentData.email)
      
      setStep('payment')
    } catch (error) {
      console.error('Student registration failed:', error)
      alert('Failed to register student. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const calculateTax = async (studentLocation?: string) => {
    if (basket.length === 0) return

    const item = basket[0]
    try {
      const response = await fetch('http://localhost:3002/api/tax/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          courseId: item.course.courseId,
          sessionId: item.selectedSessionId,
          studentLocation
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to calculate tax')
      }

      const result = await response.json()
      setTaxCalculation(result)
    } catch (error) {
      console.error('Tax calculation failed:', error)
      // Use default values if tax calculation fails
      setTaxCalculation({
        subtotal: item.course.price,
        tax: item.course.price * 0.2,
        total: item.course.price * 1.2,
        taxRate: 0.2
      })
    }
  }

  const handlePaymentSubmit = async (paymentData: any) => {
    setIsLoading(true)
    try {
      if (!student || basket.length === 0 || !taxCalculation) {
        throw new Error('Missing required data')
      }

      const item = basket[0]
      
      // Process payment
      const response = await fetch('http://localhost:3002/api/payments/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId: student.studentId,
          courseId: item.course.courseId,
          sessionId: item.selectedSessionId,
          paymentMethod: paymentData,
          amount: taxCalculation.total
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Payment failed')
      }

      const result = await response.json()
      
      // Redirect to confirmation page with enrollment details
      router.push(`/confirmation?enrollmentId=${result.enrollmentId}&paymentId=${result.paymentId}`)

    } catch (error: any) {
      console.error('Payment failed:', error)
      alert(`Payment failed: ${error.message}`)
    } finally {
      setIsLoading(false)
    }
  }

  if (basket.length === 0) {
    return <div>Redirecting to basket...</div>
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '40px' }}>
      <div>
        <div style={{ marginBottom: '30px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
            <div style={{
              backgroundColor: step === 'student' ? '#2c5aa0' : '#28a745',
              color: 'white',
              borderRadius: '50%',
              width: '30px',
              height: '30px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '10px',
              fontSize: '14px',
              fontWeight: 'bold'
            }}>
              {step === 'student' ? '1' : '✓'}
            </div>
            <span style={{ 
              fontWeight: step === 'student' ? 'bold' : 'normal',
              color: step === 'student' ? '#2c5aa0' : '#28a745'
            }}>
              Student Details
            </span>
            
            <div style={{
              backgroundColor: step === 'payment' ? '#2c5aa0' : '#ccc',
              color: 'white',
              borderRadius: '50%',
              width: '30px',
              height: '30px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginLeft: '20px',
              marginRight: '10px',
              fontSize: '14px',
              fontWeight: 'bold'
            }}>
              2
            </div>
            <span style={{ 
              fontWeight: step === 'payment' ? 'bold' : 'normal',
              color: step === 'payment' ? '#2c5aa0' : '#666'
            }}>
              Payment
            </span>
          </div>
        </div>

        {step === 'student' && (
          <StudentForm 
            onSubmit={handleStudentSubmit}
            isLoading={isLoading}
          />
        )}

        {step === 'payment' && student && (
          <PaymentForm 
            student={student}
            taxCalculation={taxCalculation}
            onSubmit={handlePaymentSubmit}
            isLoading={isLoading}
            onBack={() => setStep('student')}
          />
        )}
      </div>

      <div>
        <PricingSummary 
          basket={basket}
          taxCalculation={taxCalculation}
          student={student}
        />
      </div>
    </div>
  )
}