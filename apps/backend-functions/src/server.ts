import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { calculateTaxHandler } from './handlers/calculate-tax'
import { createCustomerHandler } from './handlers/create-customer'
import { processPaymentHandler } from './handlers/process-payment'
import { confirmEnrollmentHandler } from './handlers/confirm-enrollment'
import { registerStudentHandler } from './handlers/register-student'
import { testZuoraConnection, MOCK_MODE } from './utils/zuora-service'

// Load environment variables
dotenv.config({ path: '../../.env' })

const app = express()
const PORT = process.env.PORT || 3002

app.use(cors())
app.use(express.json())

// Health check with Zuora connection status
app.get('/health', async (req, res) => {
  const zuoraConnected = await testZuoraConnection()
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    zuora: {
      mockMode: MOCK_MODE,
      connected: zuoraConnected
    }
  })
})

// API routes
app.post('/api/tax/calculate', calculateTaxHandler)
app.post('/api/students/register', registerStudentHandler)
app.post('/api/customers/create', createCustomerHandler)
app.post('/api/payments/process', processPaymentHandler)
app.post('/api/enrollments/confirm', confirmEnrollmentHandler)

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('API Error:', err)
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  })
})

app.listen(PORT, () => {
  console.log(`Backend functions server running on port ${PORT}`)
  console.log(`Health check: http://localhost:${PORT}/health`)
})