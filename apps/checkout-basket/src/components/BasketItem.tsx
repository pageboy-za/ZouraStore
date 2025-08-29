import React from 'react'
import { BasketItem as BasketItemType, CourseSession } from '@zuora-checkout/shared-types'

interface BasketItemProps {
  item: BasketItemType
  onRemove: (courseId: string) => void
  onUpdateSession: (courseId: string, sessionId: string) => void
}

export default function BasketItem({ item, onRemove, onUpdateSession }: BasketItemProps) {
  const { course, selectedSessionId } = item

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const getSelectedSession = () => {
    return course.sessions.find(s => s.sessionId === selectedSessionId)
  }

  const getSessionStatus = (session: CourseSession) => {
    const availability = session.maxStudents - session.currentEnrollments
    if (availability <= 0) return 'Full'
    if (availability <= 5) return `${availability} spots left`
    return 'Available'
  }

  const selectedSession = getSelectedSession()

  return (
    <div style={{
      border: '1px solid #ddd',
      borderRadius: '8px',
      padding: '24px',
      marginBottom: '16px',
      backgroundColor: 'white'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: '0 0 8px 0' }}>{course.title}</h3>
          <p style={{ color: '#666', fontSize: '14px', margin: '0 0 16px 0' }}>
            {course.description}
          </p>
          
          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '14px' }}>Selected Session:</h4>
            {selectedSession && (
              <div style={{
                padding: '8px',
                backgroundColor: '#f0f7ff',
                border: '1px solid #b3d9ff',
                borderRadius: '4px',
                fontSize: '14px'
              }}>
                <div style={{ fontWeight: '500' }}>
                  {formatDate(selectedSession.startDate)} - {formatDate(selectedSession.endDate)}
                </div>
                <div style={{ color: '#666', fontSize: '12px' }}>
                  {getSessionStatus(selectedSession)}
                </div>
              </div>
            )}
          </div>

          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '14px' }}>Change Session:</h4>
            <select
              value={selectedSessionId}
              onChange={(e) => onUpdateSession(course.courseId, e.target.value)}
              style={{
                padding: '8px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                minWidth: '200px'
              }}
            >
              {course.sessions.map(session => {
                const isAvailable = session.currentEnrollments < session.maxStudents
                return (
                  <option 
                    key={session.sessionId} 
                    value={session.sessionId}
                    disabled={!isAvailable}
                  >
                    {formatDate(session.startDate)} - {getSessionStatus(session)}
                  </option>
                )
              })}
            </select>
          </div>
        </div>
        
        <div style={{ 
          marginLeft: '20px',
          textAlign: 'right',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end'
        }}>
          <div style={{ 
            fontSize: '20px', 
            fontWeight: 'bold', 
            color: '#2c5aa0',
            marginBottom: '12px'
          }}>
            £{course.price.toLocaleString()}
          </div>
          
          <button
            onClick={() => onRemove(course.courseId)}
            style={{
              padding: '8px 16px',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  )
}