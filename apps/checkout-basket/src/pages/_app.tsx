import React, { useState, useEffect } from 'react'
import type { AppProps } from 'next/app'
import { BasketItem, Student } from '@zuora-checkout/shared-types'

export interface CheckoutAppState {
  basket: BasketItem[]
  student: Student | null
  setBasket: (basket: BasketItem[]) => void
  setStudent: (student: Student) => void
  clearCheckout: () => void
}

export const CheckoutAppContext = React.createContext<CheckoutAppState>({
  basket: [],
  student: null,
  setBasket: () => {},
  setStudent: () => {},
  clearCheckout: () => {}
})

export default function App({ Component, pageProps }: AppProps) {
  const [basket, setBasket] = useState<BasketItem[]>([])
  const [student, setStudent] = useState<Student | null>(null)

  useEffect(() => {
    const savedBasket = localStorage.getItem('checkout-basket')
    const savedStudent = localStorage.getItem('checkout-student')
    
    if (savedBasket) {
      setBasket(JSON.parse(savedBasket))
    }
    if (savedStudent) {
      setStudent(JSON.parse(savedStudent))
    }
  }, [])

  useEffect(() => {
    if (basket.length > 0) {
      localStorage.setItem('checkout-basket', JSON.stringify(basket))
    }
  }, [basket])

  useEffect(() => {
    if (student) {
      localStorage.setItem('checkout-student', JSON.stringify(student))
    }
  }, [student])

  const clearCheckout = () => {
    setBasket([])
    setStudent(null)
    localStorage.removeItem('checkout-basket')
    localStorage.removeItem('checkout-student')
  }

  const appState: CheckoutAppState = {
    basket,
    student,
    setBasket,
    setStudent,
    clearCheckout
  }

  return (
    <CheckoutAppContext.Provider value={appState}>
      <div style={{ fontFamily: 'Arial, sans-serif', margin: '0 auto', maxWidth: '1200px', padding: '20px' }}>
        <header style={{ borderBottom: '1px solid #eee', paddingBottom: '20px', marginBottom: '30px' }}>
          <h1>Course Checkout</h1>
          <nav>
            <a href="http://localhost:3000/" style={{ marginRight: '20px' }}>← Back to Courses</a>
            <a href="/basket" style={{ marginRight: '20px' }}>Basket</a>
            <a href="/checkout">Checkout</a>
          </nav>
        </header>
        <Component {...pageProps} />
      </div>
    </CheckoutAppContext.Provider>
  )
}