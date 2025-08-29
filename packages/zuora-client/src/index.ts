export { ZuoraClient, ZuoraConfig } from './client'
export { ZuoraBillingService } from './billing'
export { ZuoraPaymentService } from './payments'
export { ZuoraCustomerService } from './customers'

// Main Zuora service that combines all functionality
import { ZuoraClient, ZuoraConfig } from './client'
import { ZuoraBillingService } from './billing'
import { ZuoraPaymentService } from './payments'
import { ZuoraCustomerService } from './customers'

export class ZuoraService {
  public client: ZuoraClient
  public billing: ZuoraBillingService
  public payments: ZuoraPaymentService
  public customers: ZuoraCustomerService

  constructor(config: ZuoraConfig) {
    this.client = new ZuoraClient(config)
    this.billing = new ZuoraBillingService(this.client)
    this.payments = new ZuoraPaymentService(this.client)
    this.customers = new ZuoraCustomerService(this.client)
  }

  // Test all services
  async testConnection(): Promise<{
    connected: boolean
    services: {
      client: boolean
      billing: boolean
      payments: boolean
      customers: boolean
    }
  }> {
    const result = {
      connected: false,
      services: {
        client: false,
        billing: false,
        payments: false,
        customers: false
      }
    }

    try {
      // Test basic client connection
      result.services.client = await this.client.testConnection()
      
      // Test billing service (try to get settings)
      try {
        await this.client.apiCall('GET', '/v1/settings/finance')
        result.services.billing = true
      } catch (e) {
        console.warn('Billing service test failed:', e)
      }

      // Test payment service (try to get gateways)
      try {
        await this.payments.getPaymentGateways()
        result.services.payments = true
      } catch (e) {
        console.warn('Payment service test failed:', e)
      }

      // Test customer service (basic query)
      try {
        await this.client.apiCall('GET', '/v1/object/account', {
          queryString: "Id != null",
          pageSize: 1
        })
        result.services.customers = true
      } catch (e) {
        console.warn('Customer service test failed:', e)
      }

      result.connected = Object.values(result.services).some(Boolean)
    } catch (error) {
      console.error('Zuora connection test failed:', error)
    }

    return result
  }
}

// Convenience function to create a configured Zuora service
export function createZuoraService(config?: Partial<ZuoraConfig>): ZuoraService {
  const defaultConfig: ZuoraConfig = {
    baseUrl: process.env.ZUORA_BASE_URL || 'https://rest.sandbox.zuora.com',
    clientId: process.env.ZUORA_CLIENT_ID || '',
    clientSecret: process.env.ZUORA_CLIENT_SECRET || ''
  }

  const finalConfig = { ...defaultConfig, ...config }

  if (!finalConfig.clientId || !finalConfig.clientSecret) {
    throw new Error('Zuora client ID and secret are required. Set ZUORA_CLIENT_ID and ZUORA_CLIENT_SECRET environment variables.')
  }

  return new ZuoraService(finalConfig)
}