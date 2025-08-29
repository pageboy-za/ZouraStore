import { ZuoraClient } from './client'
import { ZuoraBillingService } from './billing'

export class ZuoraCustomerService {
  private billingService: ZuoraBillingService

  constructor(private client: ZuoraClient) {
    this.billingService = new ZuoraBillingService(client)
  }

  // Create complete customer (account + contact)
  async createCustomer(customerData: {
    firstName: string
    lastName: string
    email: string
    phone?: string
    currency?: string
    billCycleDay?: number
  }) {
    // Create account first
    const account = await this.billingService.createAccount({
      name: `${customerData.firstName} ${customerData.lastName}`,
      currency: customerData.currency || 'GBP',
      billCycleDay: customerData.billCycleDay || 1,
      status: 'Active'
    })

    // Create contact
    const contact = await this.billingService.createContact({
      accountId: account.id,
      firstName: customerData.firstName,
      lastName: customerData.lastName,
      workEmail: customerData.email,
      workPhone: customerData.phone
    })

    return {
      account,
      contact
    }
  }

  // Get customer by account ID
  async getCustomer(accountId: string) {
    const accountResponse = await this.client.apiCall<any>('GET', `/v1/object/account/${accountId}`)
    const contactResponse = await this.client.apiCall<any>('GET', `/v1/object/contact`, {
      queryString: `AccountId = '${accountId}'`
    })

    return {
      account: accountResponse,
      contact: contactResponse.records?.[0]
    }
  }

  // Update customer information
  async updateCustomer(accountId: string, updateData: {
    firstName?: string
    lastName?: string
    email?: string
    phone?: string
  }) {
    // Update account name if names changed
    if (updateData.firstName || updateData.lastName) {
      const customer = await this.getCustomer(accountId)
      const currentFirstName = updateData.firstName || customer.contact?.FirstName
      const currentLastName = updateData.lastName || customer.contact?.LastName
      
      await this.client.apiCall('PUT', `/v1/object/account/${accountId}`, {
        Name: `${currentFirstName} ${currentLastName}`
      })
    }

    // Update contact details
    const contactResponse = await this.client.apiCall<any>('GET', `/v1/object/contact`, {
      queryString: `AccountId = '${accountId}'`
    })
    
    if (contactResponse.records?.[0]) {
      const contactId = contactResponse.records[0].Id
      const contactUpdateData: any = {}
      
      if (updateData.firstName) contactUpdateData.FirstName = updateData.firstName
      if (updateData.lastName) contactUpdateData.LastName = updateData.lastName
      if (updateData.email) contactUpdateData.WorkEmail = updateData.email
      if (updateData.phone) contactUpdateData.WorkPhone = updateData.phone

      if (Object.keys(contactUpdateData).length > 0) {
        await this.client.apiCall('PUT', `/v1/object/contact/${contactId}`, contactUpdateData)
      }
    }

    return { success: true }
  }

  // Get customer subscriptions
  async getCustomerSubscriptions(accountId: string) {
    const response = await this.client.apiCall<any>('GET', '/v1/object/subscription', {
      queryString: `AccountId = '${accountId}'`
    })

    return response.records || []
  }

  // Get customer payment methods
  async getCustomerPaymentMethods(accountId: string) {
    const response = await this.client.apiCall<any>('GET', '/v1/object/payment-method', {
      queryString: `AccountId = '${accountId}'`
    })

    return response.records || []
  }

  // Get customer invoices
  async getCustomerInvoices(accountId: string) {
    const response = await this.client.apiCall<any>('GET', '/v1/object/invoice', {
      queryString: `AccountId = '${accountId}'`
    })

    return response.records || []
  }

  // Deactivate customer (set account to cancelled)
  async deactivateCustomer(accountId: string, reason?: string) {
    await this.client.apiCall('PUT', `/v1/object/account/${accountId}`, {
      Status: 'Cancelled',
      CancelledDate: new Date().toISOString().split('T')[0],
      ReasonCode: reason || 'Customer Request'
    })

    return { success: true }
  }
}