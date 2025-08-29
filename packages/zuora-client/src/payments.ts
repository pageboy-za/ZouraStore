import { ZuoraClient } from './client'
import { ZuoraPayment } from '@zuora-checkout/shared-types'

export class ZuoraPaymentService {
  constructor(private client: ZuoraClient) {}

  // Create Payment Method
  async createPaymentMethod(paymentMethodData: {
    accountId: string
    type: 'CreditCard' | 'PayPal' | 'BankTransfer'
    creditCardData?: {
      cardHolderName: string
      cardNumber: string
      cardType: string
      expirationMonth: number
      expirationYear: number
      securityCode: string
    }
    paypalData?: {
      email: string
      paypalId: string
    }
  }): Promise<{ id: string; success: boolean }> {
    let requestData: any = {
      AccountId: paymentMethodData.accountId,
      Type: paymentMethodData.type
    }

    if (paymentMethodData.type === 'CreditCard' && paymentMethodData.creditCardData) {
      requestData = {
        ...requestData,
        CreditCardHolderName: paymentMethodData.creditCardData.cardHolderName,
        CreditCardNumber: paymentMethodData.creditCardData.cardNumber,
        CreditCardType: paymentMethodData.creditCardData.cardType,
        CreditCardExpirationMonth: paymentMethodData.creditCardData.expirationMonth,
        CreditCardExpirationYear: paymentMethodData.creditCardData.expirationYear,
        CreditCardSecurityCode: paymentMethodData.creditCardData.securityCode
      }
    } else if (paymentMethodData.type === 'PayPal' && paymentMethodData.paypalData) {
      requestData = {
        ...requestData,
        PaypalEmail: paymentMethodData.paypalData.email,
        PaypalId: paymentMethodData.paypalData.paypalId
      }
    }

    const response = await this.client.apiCall<any>('POST', '/v1/object/payment-method', requestData)

    if (!response.success) {
      throw new Error(`Failed to create payment method: ${response.reasons?.[0]?.message || 'Unknown error'}`)
    }

    return {
      id: response.id,
      success: true
    }
  }

  // Process Payment
  async createPayment(paymentData: {
    accountId: string
    invoiceId?: string
    amount: number
    paymentMethodId: string
    type?: 'External' | 'Electronic'
    gatewayOptions?: {
      gateway?: string
      gatewayOrderId?: string
    }
  }): Promise<ZuoraPayment> {
    const response = await this.client.apiCall<any>('POST', '/v1/object/payment', {
      AccountId: paymentData.accountId,
      InvoiceId: paymentData.invoiceId,
      Amount: paymentData.amount,
      PaymentMethodId: paymentData.paymentMethodId,
      Type: paymentData.type || 'External',
      Status: 'Processed',
      EffectiveDate: new Date().toISOString().split('T')[0],
      ...paymentData.gatewayOptions
    })

    if (!response.success) {
      throw new Error(`Failed to create payment: ${response.reasons?.[0]?.message || 'Unknown error'}`)
    }

    return {
      id: response.id,
      accountId: paymentData.accountId,
      invoiceId: paymentData.invoiceId,
      amount: paymentData.amount,
      paymentMethodId: paymentData.paymentMethodId,
      status: 'Processed',
      gatewayTransactionId: response.gatewayTransactionId
    }
  }

  // Refund Payment
  async refundPayment(refundData: {
    paymentId: string
    amount?: number
    reasonCode?: string
  }): Promise<{ id: string; success: boolean }> {
    const response = await this.client.apiCall<any>('POST', '/v1/object/refund', {
      PaymentId: refundData.paymentId,
      Amount: refundData.amount,
      ReasonCode: refundData.reasonCode || 'Standard Refund',
      Type: 'External'
    })

    if (!response.success) {
      throw new Error(`Failed to create refund: ${response.reasons?.[0]?.message || 'Unknown error'}`)
    }

    return {
      id: response.id,
      success: true
    }
  }

  // Get Payment Gateway Information
  async getPaymentGateways(): Promise<Array<{
    id: string
    name: string
    type: string
    status: string
  }>> {
    try {
      const response = await this.client.apiCall<any>('GET', '/v1/payment-gateways')
      
      return response.gateways?.map((gw: any) => ({
        id: gw.id,
        name: gw.name,
        type: gw.type,
        status: gw.status
      })) || []
    } catch (error) {
      console.warn('Failed to fetch payment gateways:', error)
      return []
    }
  }

  // Validate Payment Method
  async validatePaymentMethod(paymentMethodId: string): Promise<{
    isValid: boolean
    validationResult?: string
  }> {
    try {
      const response = await this.client.apiCall<any>('POST', `/v1/payment-methods/${paymentMethodId}/validate`)
      
      return {
        isValid: response.success,
        validationResult: response.validationResult
      }
    } catch (error) {
      return {
        isValid: false,
        validationResult: 'Validation failed'
      }
    }
  }
}