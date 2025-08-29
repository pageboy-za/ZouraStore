import React, { useState } from 'react'
import { Student } from '@zuora-checkout/shared-types'

interface PaymentFormProps {
  student: Student
  taxCalculation: any
  onSubmit: (paymentData: any) => void
  onBack: () => void
  isLoading: boolean
}

export default function PaymentForm({ student, taxCalculation, onSubmit, onBack, isLoading }: PaymentFormProps) {
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [cardData, setCardData] = useState({
    cardNumber: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    cardholderName: ''
  })

  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setCardData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const paymentData = {
      id: `payment-method-${Date.now()}`,
      type: paymentMethod as 'card' | 'paypal' | 'apple_pay' | 'google_pay' | 'open_banking',
      ...(paymentMethod === 'card' && {
        last4: cardData.cardNumber.slice(-4),
        brand: 'visa', // Mock brand detection
        expiryMonth: parseInt(cardData.expiryMonth),
        expiryYear: parseInt(cardData.expiryYear)
      })
    }
    
    onSubmit(paymentData)
  }

  return (
    <div style={{
      border: '1px solid #ddd',
      borderRadius: '8px',
      padding: '24px',
      backgroundColor: 'white'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h2 style={{ margin: '0' }}>Payment Details</h2>
        <button
          type="button"
          onClick={onBack}
          disabled={isLoading}
          style={{
            padding: '8px 16px',
            backgroundColor: 'transparent',
            color: '#2c5aa0',
            border: '1px solid #2c5aa0',
            borderRadius: '4px',
            fontSize: '14px',
            cursor: isLoading ? 'not-allowed' : 'pointer'
          }}
        >
          ← Back to Details
        </button>
      </div>

      <div style={{ marginBottom: '20px', padding: '16px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
        <div style={{ fontSize: '14px', color: '#666' }}>
          <div><strong>Student:</strong> {student.firstName} {student.lastName}</div>
          <div><strong>Email:</strong> {student.email}</div>
          <div style={{ marginTop: '8px' }}>
            <strong>Total Amount:</strong> £{taxCalculation?.total?.toLocaleString() || '0'}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '24px' }}>
          <h4 style={{ margin: '0 0 16px 0' }}>Select Payment Method</h4>
          
          <div style={{ display: 'grid', gap: '12px' }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer',
              backgroundColor: paymentMethod === 'card' ? '#f0f7ff' : 'white'
            }}>
              <input
                type="radio"
                name="paymentMethod"
                value="card"
                checked={paymentMethod === 'card'}
                onChange={(e) => setPaymentMethod(e.target.value)}
                style={{ marginRight: '8px' }}
              />
              <span>💳 Credit/Debit Card</span>
            </label>

            <label style={{
              display: 'flex',
              alignItems: 'center',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer',
              backgroundColor: paymentMethod === 'paypal' ? '#f0f7ff' : 'white'
            }}>
              <input
                type="radio"
                name="paymentMethod"
                value="paypal"
                checked={paymentMethod === 'paypal'}
                onChange={(e) => setPaymentMethod(e.target.value)}
                style={{ marginRight: '8px' }}
              />
              <span>💙 PayPal</span>
            </label>

            <label style={{
              display: 'flex',
              alignItems: 'center',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer',
              backgroundColor: paymentMethod === 'apple_pay' ? '#f0f7ff' : 'white'
            }}>
              <input
                type="radio"
                name="paymentMethod"
                value="apple_pay"
                checked={paymentMethod === 'apple_pay'}
                onChange={(e) => setPaymentMethod(e.target.value)}
                style={{ marginRight: '8px' }}
              />
              <span>🍎 Apple Pay</span>
            </label>
          </div>
        </div>

        {paymentMethod === 'card' && (
          <div style={{ marginBottom: '24px' }}>
            <h4 style={{ margin: '0 0 16px 0' }}>Card Details</h4>
            
            <div style={{ marginBottom: '16px' }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '6px', 
                fontWeight: '500' 
              }}>
                Cardholder Name
              </label>
              <input
                type="text"
                name="cardholderName"
                value={cardData.cardholderName}
                onChange={handleCardChange}
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '16px',
                  boxSizing: 'border-box'
                }}
                placeholder="John Doe"
                required
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '6px', 
                fontWeight: '500' 
              }}>
                Card Number
              </label>
              <input
                type="text"
                name="cardNumber"
                value={cardData.cardNumber}
                onChange={handleCardChange}
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '16px',
                  boxSizing: 'border-box'
                }}
                placeholder="4111 1111 1111 1111"
                maxLength={19}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '6px', 
                  fontWeight: '500' 
                }}>
                  Expiry Month
                </label>
                <select
                  name="expiryMonth"
                  value={cardData.expiryMonth}
                  onChange={handleCardChange}
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '16px',
                    boxSizing: 'border-box'
                  }}
                  required
                >
                  <option value="">Month</option>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                    <option key={month} value={month.toString().padStart(2, '0')}>
                      {month.toString().padStart(2, '0')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '6px', 
                  fontWeight: '500' 
                }}>
                  Expiry Year
                </label>
                <select
                  name="expiryYear"
                  value={cardData.expiryYear}
                  onChange={handleCardChange}
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '16px',
                    boxSizing: 'border-box'
                  }}
                  required
                >
                  <option value="">Year</option>
                  {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() + i).map(year => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '6px', 
                  fontWeight: '500' 
                }}>
                  CVV
                </label>
                <input
                  type="text"
                  name="cvv"
                  value={cardData.cvv}
                  onChange={handleCardChange}
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '16px',
                    boxSizing: 'border-box'
                  }}
                  placeholder="123"
                  maxLength={4}
                  required
                />
              </div>
            </div>
          </div>
        )}

        <div style={{ 
          padding: '16px',
          backgroundColor: '#f8f9fa',
          borderRadius: '4px',
          marginBottom: '24px',
          fontSize: '12px',
          color: '#666'
        }}>
          🔒 Your payment information is secure and encrypted. This is a demo system with mock payment processing.
        </div>

        <button
          type="submit"
          disabled={isLoading}
          style={{
            width: '100%',
            padding: '16px',
            backgroundColor: isLoading ? '#ccc' : '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: isLoading ? 'not-allowed' : 'pointer'
          }}
        >
          {isLoading ? 'Processing Payment...' : `Complete Purchase - £${taxCalculation?.total?.toLocaleString() || '0'}`}
        </button>
      </form>
    </div>
  )
}