import axios, { AxiosInstance } from 'axios'

export interface ZuoraConfig {
  baseUrl: string
  clientId: string
  clientSecret: string
}

export class ZuoraClient {
  private client: AxiosInstance
  private accessToken: string | null = null
  private tokenExpiry: Date | null = null
  
  constructor(private config: ZuoraConfig) {
    this.client = axios.create({
      baseURL: config.baseUrl,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    })
    
    // Add request interceptor to ensure valid token
    this.client.interceptors.request.use(async (config: any) => {
      await this.ensureValidToken()
      if (this.accessToken) {
        config.headers.Authorization = `Bearer ${this.accessToken}`
      }
      return config
    })
    
    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response: any) => response,
      (error: any) => {
        if (error.response?.status === 401) {
          // Token expired, clear it so next request will refresh
          this.accessToken = null
          this.tokenExpiry = null
        }
        return Promise.reject(error)
      }
    )
  }
  
  private async ensureValidToken(): Promise<void> {
    if (this.accessToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
      return // Token is still valid
    }
    
    await this.authenticate()
  }
  
  private async authenticate(): Promise<void> {
    try {
      const response = await axios.post(`${this.config.baseUrl}/oauth/token`, {
        grant_type: 'client_credentials',
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret
      }, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      })
      
      this.accessToken = response.data.access_token
      // Set expiry to 5 minutes before actual expiry for safety
      const expiresIn = response.data.expires_in - 300
      this.tokenExpiry = new Date(Date.now() + expiresIn * 1000)
      
      console.log('Zuora authentication successful')
    } catch (error) {
      console.error('Zuora authentication failed:', error)
      throw new Error('Failed to authenticate with Zuora')
    }
  }
  
  // Generic method for making API calls
  async apiCall<T>(method: 'GET' | 'POST' | 'PUT' | 'DELETE', endpoint: string, data?: any): Promise<T> {
    try {
      const response = await this.client.request({
        method,
        url: endpoint,
        data
      })
      return response.data
    } catch (error: any) {
      console.error(`Zuora API error (${method} ${endpoint}):`, error.response?.data || error.message)
      throw error
    }
  }
  
  // Test connection
  async testConnection(): Promise<boolean> {
    try {
      await this.apiCall('GET', '/v1/settings/listing')
      return true
    } catch (error) {
      return false
    }
  }
}