import React from 'react'
import { BasketItem, Student } from '@zuora-checkout/shared-types'

interface PricingSummaryProps {
  basket: BasketItem[]
  taxCalculation?: any
  student?: Student | null
}

export default function PricingSummary({ basket, taxCalculation, student }: PricingSummaryProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const getSelectedSession = (item: BasketItem) => {
    return item.course.sessions.find(s => s.sessionId === item.selectedSessionId)
  }

  if (basket.length === 0) {
    return null
  }

  const item = basket[0]
  const selectedSession = getSelectedSession(item)

  return (
    <div style={{
      border: '1px solid #ddd',
      borderRadius: '8px',
      padding: '24px',
      backgroundColor: '#f9f9f9',
      position: 'sticky',
      top: '20px'
    }}>
      <h3 style={{ margin: '0 0 20px 0' }}>Order Summary</h3>

      {/* Course Details */}
      <div style={{ marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #eee' }}>
        <h4 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>{item.course.title}</h4>
        <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#666' }}>
          {item.course.description.substring(0, 100)}...
        </p>
        {selectedSession && (
          <div style={{ fontSize: '14px', color: '#666' }}>
            <div><strong>Start Date:</strong> {formatDate(selectedSession.startDate)}</div>
            <div><strong>End Date:</strong> {formatDate(selectedSession.endDate)}</div>
          </div>
        )}
      </div>

      {/* Student Details */}
      {student && (
        <div style={{ marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #eee' }}>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>Student Details</h4>
          <div style={{ fontSize: '14px', color: '#666' }}>
            <div>{student.firstName} {student.lastName}</div>
            <div>{student.email}</div>
            {student.phone && <div>{student.phone}</div>}
          </div>
        </div>
      )}

      {/* Pricing Breakdown */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          marginBottom: '8px',
          fontSize: '14px'
        }}>
          <span>Course Fee:</span>
          <span>£{item.course.price.toLocaleString()}</span>
        </div>

        {taxCalculation && (
          <>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginBottom: '8px',
              fontSize: '14px'
            }}>
              <span>Tax ({(taxCalculation.taxRate * 100).toFixed(0)}%):</span>
              <span>£{taxCalculation.tax.toLocaleString()}</span>
            </div>
            
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              paddingTop: '12px',
              borderTop: '1px solid #ddd',
              fontSize: '18px',
              fontWeight: 'bold',
              color: '#2c5aa0'
            }}>
              <span>Total:</span>
              <span>£{taxCalculation.total.toLocaleString()}</span>
            </div>
          </>
        )}
      </div>

      {!taxCalculation && (
        <div style={{ 
          padding: '12px',
          backgroundColor: '#fff3cd',
          border: '1px solid #ffeaa7',
          borderRadius: '4px',
          fontSize: '12px',
          color: '#856404'
        }}>
          Tax will be calculated based on your location in the next step.
        </div>
      )}

      {taxCalculation && (
        <div style={{ 
          padding: '12px',
          backgroundColor: '#d1ecf1',
          border: '1px solid #bee5eb',
          borderRadius: '4px',
          fontSize: '12px',
          color: '#0c5460'
        }}>
          ✓ Tax calculated based on your location
        </div>
      )}
    </div>
  )
}