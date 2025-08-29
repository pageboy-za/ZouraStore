import { createZuoraService, ZuoraService } from '@zuora-checkout/zuora-client'

let zuoraService: ZuoraService | null = null

export function getZuoraService(): ZuoraService {
  if (!zuoraService) {
    try {
      zuoraService = createZuoraService()
      console.log('Zuora service initialized successfully')
    } catch (error) {
      console.error('Failed to initialize Zuora service:', error)
      throw error
    }
  }
  return zuoraService
}

// Mock mode flag - when true, uses mock responses instead of real Zuora calls
export const MOCK_MODE = process.env.ZUORA_MOCK_MODE === 'true' || 
  !process.env.ZUORA_CLIENT_ID || 
  !process.env.ZUORA_CLIENT_SECRET

export async function testZuoraConnection(): Promise<boolean> {
  if (MOCK_MODE) {
    console.log('Running in mock mode - skipping Zuora connection test')
    return true
  }

  try {
    const service = getZuoraService()
    const result = await service.testConnection()
    console.log('Zuora connection test result:', result)
    return result.connected
  } catch (error) {
    console.error('Zuora connection test failed:', error)
    return false
  }
}