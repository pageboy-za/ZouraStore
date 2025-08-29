import React, { useContext, useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { CheckoutAppContext } from '@/pages/_app'

export default function ConfirmationPage() {
  const router = useRouter()
  const { basket, student, clearCheckout } = useContext(CheckoutAppContext)
  const [enrollmentDetails, setEnrollmentDetails] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const { enrollmentId, paymentId } = router.query
    
    if (enrollmentId && paymentId) {
      // In a real app, you'd fetch enrollment details from the API
      // For now, we'll use mock data based on the basket and student
      fetchEnrollmentDetails(enrollmentId as string)
    }
  }, [router.query])

  const fetchEnrollmentDetails = async (enrollmentId: string) => {
    try {
      setIsLoading(true)
      
      // Mock API call - in production this would fetch from your backend
      await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate network delay
      
      const mockEnrollmentDetails = {
        enrollmentId,
        student,
        course: basket[0]?.course,
        selectedSession: basket[0]?.course.sessions.find(s => s.sessionId === basket[0]?.selectedSessionId),
        paymentDetails: {
          paymentId: router.query.paymentId,
          amount: 2998.80, // Mock total with tax
          currency: 'GBP',
          paymentDate: new Date().toISOString(),
          invoiceNumber: `INV-${Date.now()}`
        },
        nextSteps: [
          'You will receive a confirmation email within 5 minutes',
          'Course materials will be available 7 days before the start date',
          'Look out for an email from your course instructor with joining instructions',
          'You can access your student portal at studentportal.example.com'
        ]
      }
      
      setEnrollmentDetails(mockEnrollmentDetails)
    } catch (error) {
      console.error('Failed to fetch enrollment details:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const handleStartOver = () => {
    clearCheckout()
    router.push('http://localhost:3000/')
  }

  const handleDownloadReceipt = () => {
    // Mock receipt download
    alert('Receipt download would be implemented here. Check your email for the receipt.')
  }

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ fontSize: '18px', color: '#666' }}>
          Loading your enrollment confirmation...
        </div>
      </div>
    )
  }

  if (!enrollmentDetails) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <h2 style={{ color: '#dc3545' }}>Confirmation Not Found</h2>
        <p>We couldn't find your enrollment confirmation. Please contact support if you believe this is an error.</p>
        <button
          onClick={handleStartOver}
          style={{
            marginTop: '20px',
            padding: '12px 24px',
            backgroundColor: '#2c5aa0',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '16px',
            cursor: 'pointer'
          }}
        >
          Browse Courses
        </button>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Success Header */}
      <div style={{
        textAlign: 'center',
        padding: '40px 20px',
        backgroundColor: '#d4edda',
        border: '1px solid #c3e6cb',
        borderRadius: '8px',
        marginBottom: '30px'
      }}>
        <div style={{
          fontSize: '48px',
          color: '#28a745',
          marginBottom: '16px'
        }}>
          ✓
        </div>
        <h1 style={{ 
          margin: '0 0 16px 0', 
          color: '#155724',
          fontSize: '28px'
        }}>
          Enrollment Confirmed!
        </h1>
        <p style={{ 
          margin: '0', 
          fontSize: '18px',
          color: '#155724'
        }}>
          Welcome to {enrollmentDetails.course?.title}
        </p>
      </div>

      {/* Enrollment Details */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '30px',
        marginBottom: '30px'
      }}>
        {/* Student & Course Info */}
        <div style={{
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '24px',
          backgroundColor: 'white'
        }}>
          <h3 style={{ margin: '0 0 20px 0' }}>Enrollment Details</h3>
          
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#2c5aa0' }}>Student</h4>
            <div style={{ fontSize: '14px', color: '#666' }}>
              <div>{enrollmentDetails.student?.firstName} {enrollmentDetails.student?.lastName}</div>
              <div>{enrollmentDetails.student?.email}</div>
              {enrollmentDetails.student?.phone && <div>{enrollmentDetails.student.phone}</div>}
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#2c5aa0' }}>Course</h4>
            <div style={{ fontSize: '14px', color: '#666' }}>
              <div style={{ fontWeight: '500' }}>{enrollmentDetails.course?.title}</div>
            </div>
          </div>

          {enrollmentDetails.selectedSession && (
            <div>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#2c5aa0' }}>Session</h4>
              <div style={{ fontSize: '14px', color: '#666' }}>
                <div><strong>Start:</strong> {formatDate(enrollmentDetails.selectedSession.startDate)}</div>
                <div><strong>End:</strong> {formatDate(enrollmentDetails.selectedSession.endDate)}</div>
                <div><strong>Session ID:</strong> {enrollmentDetails.selectedSession.sessionId}</div>
              </div>
            </div>
          )}
        </div>

        {/* Payment Info */}
        <div style={{
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '24px',
          backgroundColor: 'white'
        }}>
          <h3 style={{ margin: '0 0 20px 0' }}>Payment Summary</h3>
          
          <div style={{ marginBottom: '16px' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              marginBottom: '8px',
              fontSize: '14px'
            }}>
              <span>Course Fee:</span>
              <span>£{enrollmentDetails.course?.price?.toLocaleString()}</span>
            </div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              marginBottom: '8px',
              fontSize: '14px'
            }}>
              <span>Tax:</span>
              <span>£{(enrollmentDetails.paymentDetails.amount - enrollmentDetails.course?.price).toLocaleString()}</span>
            </div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              paddingTop: '8px',
              borderTop: '1px solid #eee',
              fontSize: '16px',
              fontWeight: 'bold',
              color: '#2c5aa0'
            }}>
              <span>Total Paid:</span>
              <span>£{enrollmentDetails.paymentDetails.amount.toLocaleString()}</span>
            </div>
          </div>

          <div style={{ fontSize: '12px', color: '#666' }}>
            <div><strong>Payment ID:</strong> {enrollmentDetails.paymentDetails.paymentId}</div>
            <div><strong>Invoice:</strong> {enrollmentDetails.paymentDetails.invoiceNumber}</div>
            <div><strong>Date:</strong> {formatDate(enrollmentDetails.paymentDetails.paymentDate)}</div>
          </div>

          <button
            onClick={handleDownloadReceipt}
            style={{
              width: '100%',
              marginTop: '16px',
              padding: '8px 16px',
              backgroundColor: 'transparent',
              color: '#2c5aa0',
              border: '1px solid #2c5aa0',
              borderRadius: '4px',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            📄 Download Receipt
          </button>
        </div>
      </div>

      {/* Next Steps */}
      <div style={{
        border: '1px solid #ddd',
        borderRadius: '8px',
        padding: '24px',
        backgroundColor: 'white',
        marginBottom: '30px'
      }}>
        <h3 style={{ margin: '0 0 20px 0' }}>What's Next?</h3>
        <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
          {enrollmentDetails.nextSteps.map((step: string, index: number) => (
            <div key={index} style={{ 
              display: 'flex', 
              alignItems: 'flex-start',
              marginBottom: '12px'
            }}>
              <span style={{ 
                color: '#28a745', 
                marginRight: '8px',
                fontSize: '16px'
              }}>
                {index + 1}.
              </span>
              <span>{step}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{
        display: 'flex',
        gap: '16px',
        justifyContent: 'center',
        marginBottom: '40px'
      }}>
        <button
          onClick={handleStartOver}
          style={{
            padding: '12px 24px',
            backgroundColor: '#2c5aa0',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '16px',
            cursor: 'pointer'
          }}
        >
          Browse More Courses
        </button>
        
        <button
          onClick={() => window.print()}
          style={{
            padding: '12px 24px',
            backgroundColor: 'transparent',
            color: '#2c5aa0',
            border: '1px solid #2c5aa0',
            borderRadius: '4px',
            fontSize: '16px',
            cursor: 'pointer'
          }}
        >
          🖨️ Print Confirmation
        </button>
      </div>

      {/* Support Info */}
      <div style={{
        textAlign: 'center',
        padding: '20px',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px',
        fontSize: '14px',
        color: '#666'
      }}>
        <div style={{ marginBottom: '8px' }}>
          <strong>Need Help?</strong>
        </div>
        <div>
          Contact our support team at <strong>support@example.com</strong> or <strong>+44 20 1234 5678</strong>
        </div>
        <div style={{ marginTop: '8px', fontSize: '12px' }}>
          Reference your enrollment ID: <code>{enrollmentDetails.enrollmentId}</code>
        </div>
      </div>
    </div>
  )
}