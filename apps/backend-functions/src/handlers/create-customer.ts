import { Request, Response } from 'express'
import { getZuoraService, MOCK_MODE } from '../utils/zuora-service'

export const createCustomerHandler = async (req: Request, res: Response) => {
  try {
    const { studentId, email, firstName, lastName, phone } = req.body

    if (!studentId || !email || !firstName || !lastName) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'studentId, email, firstName, and lastName are required'
      })
    }

    if (MOCK_MODE) {
      // Mock Zuora customer creation
      const mockZuoraAccount = {
        id: `zuora-account-${Date.now()}`,
        accountNumber: `AC-${studentId.slice(-8).toUpperCase()}`,
        name: `${firstName} ${lastName}`,
        currency: 'GBP',
        billCycleDay: 1,
        status: 'Active' as const
      }

      const mockZuoraContact = {
        id: `zuora-contact-${Date.now()}`,
        accountId: mockZuoraAccount.id,
        firstName,
        lastName,
        workEmail: email,
        workPhone: phone
      }

      console.log('Zuora customer created (MOCK):', mockZuoraAccount.accountNumber)

      res.json({
        success: true,
        account: mockZuoraAccount,
        contact: mockZuoraContact
      })
    } else {
      // Real Zuora customer creation
      try {
        const zuoraService = getZuoraService()
        
        const customer = await zuoraService.customers.createCustomer({
          firstName,
          lastName,
          email,
          phone,
          currency: 'GBP',
          billCycleDay: 1
        })

        console.log('Zuora customer created (REAL):', customer.account.accountNumber)

        res.json({
          success: true,
          account: customer.account,
          contact: customer.contact
        })

      } catch (zuoraError: any) {
        console.error('Zuora customer creation failed, falling back to mock:', zuoraError)
        
        // Fallback to mock creation
        const mockZuoraAccount = {
          id: `zuora-fallback-${Date.now()}`,
          accountNumber: `AC-${studentId.slice(-8).toUpperCase()}`,
          name: `${firstName} ${lastName}`,
          currency: 'GBP',
          billCycleDay: 1,
          status: 'Active' as const
        }

        const mockZuoraContact = {
          id: `zuora-contact-fallback-${Date.now()}`,
          accountId: mockZuoraAccount.id,
          firstName,
          lastName,
          workEmail: email,
          workPhone: phone
        }

        console.log('Zuora customer created (FALLBACK):', mockZuoraAccount.accountNumber)

        res.json({
          success: true,
          account: mockZuoraAccount,
          contact: mockZuoraContact,
          fallback: true,
          error: zuoraError.message
        })
      }
    }

  } catch (error) {
    console.error('Customer creation error:', error)
    res.status(500).json({
      error: 'Customer creation failed',
      message: 'Unable to create Zuora customer at this time'
    })
  }
}