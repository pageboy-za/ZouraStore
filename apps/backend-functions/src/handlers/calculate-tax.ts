import { Request, Response } from 'express'
import { TaxCalculationRequest, TaxCalculationResponse } from '@zuora-checkout/shared-types'
import { getZuoraService, MOCK_MODE } from '../utils/zuora-service'

export const calculateTaxHandler = async (req: Request, res: Response) => {
  try {
    const { courseId, sessionId, studentLocation }: TaxCalculationRequest = req.body

    if (!courseId || !sessionId) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'courseId and sessionId are required'
      })
    }

    const subtotal = 2499.00 // This would come from course pricing lookup

    let response: TaxCalculationResponse

    if (MOCK_MODE) {
      // Mock tax calculation
      let taxRate = 0.20 // Default UK VAT rate

      // Simple location-based tax logic (mock)
      if (studentLocation?.toLowerCase().includes('us')) {
        taxRate = 0.08 // US sales tax example
      } else if (studentLocation?.toLowerCase().includes('eu')) {
        taxRate = 0.21 // EU VAT example
      }

      const tax = Math.round(subtotal * taxRate * 100) / 100
      const total = subtotal + tax

      response = {
        subtotal,
        tax,
        total,
        taxRate
      }

      console.log(`Tax calculated (MOCK) for ${courseId}/${sessionId}:`, response)
    } else {
      // Real Zuora tax calculation
      try {
        const zuoraService = getZuoraService()
        
        // Create temporary account for tax calculation
        const tempCustomer = await zuoraService.customers.createCustomer({
          firstName: 'Tax',
          lastName: 'Calculation',
          email: 'tax@temp.com',
          currency: 'GBP'
        })

        // Parse location for tax calculation
        let soldToContact = undefined
        if (studentLocation) {
          // Simple parsing - in production you'd have more sophisticated location parsing
          const locationLower = studentLocation.toLowerCase()
          if (locationLower.includes('us') || locationLower.includes('united states')) {
            soldToContact = { country: 'US', state: 'CA' } // Default to CA
          } else if (locationLower.includes('uk') || locationLower.includes('united kingdom')) {
            soldToContact = { country: 'GB' }
          } else if (locationLower.includes('de') || locationLower.includes('germany')) {
            soldToContact = { country: 'DE' }
          }
        }

        const taxResult = await zuoraService.billing.calculateTax({
          accountId: tempCustomer.account.id,
          items: [{ amount: subtotal, taxCode: 'Services' }],
          soldToContact
        })

        const tax = taxResult.totalTax
        const total = subtotal + tax
        const taxRate = subtotal > 0 ? tax / subtotal : 0

        response = {
          subtotal,
          tax,
          total,
          taxRate
        }

        console.log(`Tax calculated (ZUORA) for ${courseId}/${sessionId}:`, response)

        // Clean up temporary account
        try {
          await zuoraService.customers.deactivateCustomer(tempCustomer.account.id, 'Temporary tax calculation')
        } catch (cleanupError) {
          console.warn('Failed to cleanup temporary account:', cleanupError)
        }

      } catch (zuoraError) {
        console.error('Zuora tax calculation failed, falling back to mock:', zuoraError)
        
        // Fallback to mock calculation
        let taxRate = 0.20
        if (studentLocation?.toLowerCase().includes('us')) {
          taxRate = 0.08
        } else if (studentLocation?.toLowerCase().includes('eu')) {
          taxRate = 0.21
        }

        const tax = Math.round(subtotal * taxRate * 100) / 100
        const total = subtotal + tax

        response = {
          subtotal,
          tax,
          total,
          taxRate
        }

        console.log(`Tax calculated (FALLBACK) for ${courseId}/${sessionId}:`, response)
      }
    }

    res.json(response)

  } catch (error) {
    console.error('Tax calculation error:', error)
    res.status(500).json({
      error: 'Tax calculation failed',
      message: 'Unable to calculate tax at this time'
    })
  }
}