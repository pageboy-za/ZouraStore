import React, { useState } from 'react'
import type { AppProps } from 'next/app'
import { BasketItem } from '@zuora-checkout/shared-types'

export interface AppState {
  basket: BasketItem[]
  addToBasket: (item: BasketItem) => void
  removeFromBasket: (courseId: string) => void
}

export const AppContext = React.createContext<AppState>({
  basket: [],
  addToBasket: () => {},
  removeFromBasket: () => {}
})

export default function App({ Component, pageProps }: AppProps) {
  const [basket, setBasket] = useState<BasketItem[]>([])

  const addToBasket = (item: BasketItem) => {
    setBasket(prev => {
      const existing = prev.find(b => b.course.courseId === item.course.courseId)
      if (existing) {
        return prev.map(b => 
          b.course.courseId === item.course.courseId 
            ? { ...b, selectedSessionId: item.selectedSessionId }
            : b
        )
      }
      return [...prev, item]
    })
  }

  const removeFromBasket = (courseId: string) => {
    setBasket(prev => prev.filter(item => item.course.courseId !== courseId))
  }

  const appState: AppState = {
    basket,
    addToBasket,
    removeFromBasket
  }

  return (
    <AppContext.Provider value={appState}>
      <div style={{ fontFamily: 'Arial, sans-serif', margin: '0 auto', maxWidth: '1200px', padding: '20px' }}>
        <header style={{ borderBottom: '1px solid #eee', paddingBottom: '20px', marginBottom: '30px' }}>
          <h1>Professional Courses</h1>
          <nav>
            <a href="/" style={{ marginRight: '20px' }}>Courses</a>
            <a href="http://localhost:3001/basket">Basket ({basket.length})</a>
          </nav>
        </header>
        <Component {...pageProps} />
      </div>
    </AppContext.Provider>
  )
}