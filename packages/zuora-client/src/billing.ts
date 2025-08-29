import { ZuoraClient } from './client'
import { ZuoraAccount, ZuoraContact, ZuoraSubscription, ZuoraInvoice } from '@zuora-checkout/shared-types'

export class ZuoraBillingService {
  constructor(private client: ZuoraClient) {}

  // Create Account
  async createAccount(accountData: {
    name: string
    currency: string
    billCycleDay: number
    status: 'Active' | 'Draft' | 'Cancelled'
  }): Promise<ZuoraAccount> {
    const response = await this.client.apiCall<any>('POST', '/v1/object/account', {
      Name: accountData.name,
      Currency: accountData.currency,
      BillCycleDay: accountData.billCycleDay,
      Status: accountData.status,
      Batch: 'Batch',
      InvoiceTemplateId: '8adc52f964ba0fdc0164c8e6a6b0074d', // Default template
      PaymentTerm: 'Net 30'
    })

    if (!response.success) {
      throw new Error(`Failed to create account: ${response.reasons?.[0]?.message || 'Unknown error'}`)
    }

    return {
      id: response.id,
      accountNumber: response.accountNumber || `AC-${response.id.slice(-8)}`,
      name: accountData.name,
      currency: accountData.currency,
      billCycleDay: accountData.billCycleDay,
      status: accountData.status
    }
  }

  // Create Contact
  async createContact(contactData: {
    accountId: string
    firstName: string
    lastName: string
    workEmail: string
    workPhone?: string
  }): Promise<ZuoraContact> {
    const response = await this.client.apiCall<any>('POST', '/v1/object/contact', {
      AccountId: contactData.accountId,
      FirstName: contactData.firstName,
      LastName: contactData.lastName,
      WorkEmail: contactData.workEmail,
      WorkPhone: contactData.workPhone
    })

    if (!response.success) {
      throw new Error(`Failed to create contact: ${response.reasons?.[0]?.message || 'Unknown error'}`)
    }

    return {
      id: response.id,
      accountId: contactData.accountId,
      firstName: contactData.firstName,
      lastName: contactData.lastName,
      workEmail: contactData.workEmail,
      workPhone: contactData.workPhone
    }
  }

  // Create Subscription
  async createSubscription(subscriptionData: {
    accountKey: string
    contractEffectiveDate: string
    serviceActivationDate: string
    termType: 'TERMED' | 'EVERGREEN'
    initialTerm: number
    autoRenew: boolean
    ratePlanCharges: Array<{
      productRatePlanChargeId: string
      quantity?: number
      price?: number
    }>
  }): Promise<ZuoraSubscription> {
    const response = await this.client.apiCall<any>('POST', '/v1/object/subscription', {
      AccountKey: subscriptionData.accountKey,
      ContractEffectiveDate: subscriptionData.contractEffectiveDate,
      ServiceActivationDate: subscriptionData.serviceActivationDate,
      TermType: subscriptionData.termType,
      InitialTerm: subscriptionData.initialTerm,
      AutoRenew: subscriptionData.autoRenew,
      RatePlans: [{
        RatePlanCharges: subscriptionData.ratePlanCharges.map(charge => ({
          ProductRatePlanChargeId: charge.productRatePlanChargeId,
          Quantity: charge.quantity || 1,
          Price: charge.price
        }))
      }]
    })

    if (!response.success) {
      throw new Error(`Failed to create subscription: ${response.reasons?.[0]?.message || 'Unknown error'}`)
    }

    return {
      id: response.id,
      accountKey: subscriptionData.accountKey,
      contractEffectiveDate: subscriptionData.contractEffectiveDate,
      serviceActivationDate: subscriptionData.serviceActivationDate,
      termType: subscriptionData.termType,
      initialTerm: subscriptionData.initialTerm,
      autoRenew: subscriptionData.autoRenew,
      status: 'Active'
    }
  }

  // Generate Invoice
  async createInvoice(invoiceData: {
    accountId: string
    invoiceDate: string
    targetDate: string
  }): Promise<ZuoraInvoice> {
    const response = await this.client.apiCall<any>('POST', '/v1/object/invoice', {
      AccountId: invoiceData.accountId,
      InvoiceDate: invoiceData.invoiceDate,
      TargetDate: invoiceData.targetDate,
      AutoPay: false
    })

    if (!response.success) {
      throw new Error(`Failed to create invoice: ${response.reasons?.[0]?.message || 'Unknown error'}`)
    }

    return {
      id: response.id,
      accountId: invoiceData.accountId,
      invoiceNumber: response.invoiceNumber || `INV-${response.id.slice(-8)}`,
      invoiceDate: invoiceData.invoiceDate,
      amount: response.amount || 0,
      balance: response.balance || 0,
      status: 'Draft'
    }
  }

  // Calculate Tax
  async calculateTax(taxData: {
    accountId: string
    items: Array<{
      amount: number
      taxCode?: string
    }>
    soldToContact?: {
      country: string
      state?: string
      city?: string
      postalCode?: string
    }
  }): Promise<{
    totalTax: number
    taxDetails: Array<{
      taxAmount: number
      taxRate: number
      taxName: string
    }>
  }> {
    const response = await this.client.apiCall<any>('POST', '/v1/tax/calculate', {
      AccountId: taxData.accountId,
      Items: taxData.items.map(item => ({
        Amount: item.amount,
        TaxCode: item.taxCode || 'TaxExempt'
      })),
      SoldToContact: taxData.soldToContact
    })

    if (!response.success) {
      throw new Error(`Failed to calculate tax: ${response.reasons?.[0]?.message || 'Unknown error'}`)
    }

    return {
      totalTax: response.totalTax || 0,
      taxDetails: response.taxDetails || []
    }
  }
}