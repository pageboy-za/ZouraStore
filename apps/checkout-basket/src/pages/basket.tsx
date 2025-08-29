import React, { useContext, useEffect } from 'react'
import { useRouter } from 'next/router'
import { CheckoutAppContext } from '@/pages/_app'
import BasketItem from '@/components/BasketItem'

export default function BasketPage() {
  const { basket, setBasket } = useContext(CheckoutAppContext)
  const router = useRouter()

  useEffect(() => {
    // Get basket data from URL params (from course catalog app)
    const urlParams = new URLSearchParams(window.location.search)
    const courseData = urlParams.get('course')
    const sessionId = urlParams.get('sessionId')
    
    if (courseData && sessionId) {
      try {
        const course = JSON.parse(decodeURIComponent(courseData))
        const basketItem = {
          course,
          selectedSessionId: sessionId,
          quantity: 1
        }
        setBasket([basketItem])
        // Clean up URL
        router.replace('/basket', undefined, { shallow: true })
      } catch (e) {
        console.error('Error parsing course data from URL:', e)
      }
    }
  }, [router, setBasket])

  const removeItem = (courseId: string) => {
    setBasket(basket.filter(item => item.course.courseId !== courseId))
  }

  const updateSessionId = (courseId: string, newSessionId: string) => {
    setBasket(basket.map(item => 
      item.course.courseId === courseId 
        ? { ...item, selectedSessionId: newSessionId }
        : item
    ))
  }

  const calculateSubtotal = () => {
    return basket.reduce((sum, item) => sum + item.course.price, 0)
  }

  if (basket.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <h2>Your basket is empty</h2>
        <p>Browse our courses to get started</p>
        <a 
          href="http://localhost:3000/" 
          style={{
            display: 'inline-block',
            marginTop: '20px',
            padding: '12px 24px',
            backgroundColor: '#2c5aa0',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '4px'
          }}
        >
          Browse Courses
        </a>
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '40px' }}>
      <div>
        <h2>Your Basket</h2>
        <div style={{ marginTop: '20px' }}>
          {basket.map(item => (
            <BasketItem 
              key={item.course.courseId}
              item={item}
              onRemove={removeItem}
              onUpdateSession={updateSessionId}
            />
          ))}
        </div>
      </div>
      
      <div>
        <div style={{
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '24px',
          backgroundColor: '#f9f9f9',
          position: 'sticky',
          top: '20px'
        }}>
          <h3 style={{ margin: '0 0 20px 0' }}>Order Summary</h3>
          
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            marginBottom: '12px',
            paddingBottom: '12px',
            borderBottom: '1px solid #eee'
          }}>
            <span>Subtotal:</span>
            <span>£{calculateSubtotal().toLocaleString()}</span>
          </div>
          
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            marginBottom: '20px',
            fontSize: '18px',
            fontWeight: 'bold'
          }}>
            <span>Total:</span>
            <span>£{calculateSubtotal().toLocaleString()}</span>
          </div>
          
          <p style={{ fontSize: '12px', color: '#666', marginBottom: '20px' }}>
            Tax will be calculated at checkout based on your location.
          </p>
          
          <button
            onClick={() => router.push('/checkout')}
            style={{
              width: '100%',
              padding: '16px',
              backgroundColor: '#2c5aa0',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  )
}