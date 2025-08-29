import React, { useContext, useState } from 'react'
import { Course, CourseSession } from '@zuora-checkout/shared-types'
import { AppContext } from '@/pages/_app'

interface CourseCardProps {
  course: Course
}

export default function CourseCard({ course }: CourseCardProps) {
  const { addToBasket } = useContext(AppContext)
  const [selectedSessionId, setSelectedSessionId] = useState<string>('')
  const [isAdding, setIsAdding] = useState(false)

  const handleAddToBasket = async () => {
    if (!selectedSessionId) {
      alert('Please select a session date')
      return
    }

    setIsAdding(true)
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // Pass data via URL parameters to avoid cross-origin localStorage issues
    const basketItem = {
      course,
      selectedSessionId,
      quantity: 1
    }
    
    const courseData = encodeURIComponent(JSON.stringify(course))
    const url = `http://localhost:3001/basket?course=${courseData}&sessionId=${selectedSessionId}`
    
    // Redirect to basket
    window.location.href = url
  }

  const getSessionStatus = (session: CourseSession) => {
    const availability = session.maxStudents - session.currentEnrollments
    if (availability <= 0) return 'Full'
    if (availability <= 5) return `${availability} spots left`
    return 'Available'
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  return (
    <div style={{
      border: '1px solid #ddd',
      borderRadius: '8px',
      padding: '24px',
      backgroundColor: 'white',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ margin: '0 0 12px 0', color: '#333' }}>{course.title}</h3>
      <p style={{ 
        color: '#666', 
        lineHeight: '1.5', 
        marginBottom: '20px'
      }}>
        {course.description}
      </p>
      
      <div style={{ marginBottom: '20px' }}>
        <div style={{ 
          fontSize: '28px', 
          fontWeight: 'bold', 
          color: '#2c5aa0',
          marginBottom: '8px'
        }}>
          £{course.price.toLocaleString()}
        </div>
        <div style={{ fontSize: '14px', color: '#666' }}>
          12-week program
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h4 style={{ margin: '0 0 12px 0', fontSize: '16px' }}>Select Start Date:</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {course.sessions.map(session => {
            const isAvailable = session.currentEnrollments < session.maxStudents
            const status = getSessionStatus(session)
            
            return (
              <label 
                key={session.sessionId}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '8px',
                  border: '1px solid #eee',
                  borderRadius: '4px',
                  cursor: isAvailable ? 'pointer' : 'not-allowed',
                  backgroundColor: !isAvailable ? '#f5f5f5' : 'white',
                  opacity: !isAvailable ? 0.6 : 1
                }}
              >
                <input
                  type="radio"
                  name={`session-${course.courseId}`}
                  value={session.sessionId}
                  checked={selectedSessionId === session.sessionId}
                  onChange={(e) => setSelectedSessionId(e.target.value)}
                  disabled={!isAvailable}
                  style={{ marginRight: '8px' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '500' }}>
                    {formatDate(session.startDate)} - {formatDate(session.endDate)}
                  </div>
                  <div style={{ 
                    fontSize: '12px', 
                    color: !isAvailable ? '#999' : status.includes('spots left') ? '#e67e22' : '#27ae60'
                  }}>
                    {status}
                  </div>
                </div>
              </label>
            )
          })}
        </div>
      </div>

      <button
        onClick={handleAddToBasket}
        disabled={!selectedSessionId || isAdding}
        style={{
          width: '100%',
          padding: '12px 24px',
          backgroundColor: !selectedSessionId || isAdding ? '#ccc' : '#2c5aa0',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          fontSize: '16px',
          fontWeight: 'bold',
          cursor: !selectedSessionId || isAdding ? 'not-allowed' : 'pointer',
          transition: 'background-color 0.2s'
        }}
      >
        {isAdding ? 'Adding to Basket...' : 'Add to Basket'}
      </button>
    </div>
  )
}