'use client'

import { useEffect, useState } from 'react'
import { PayPalButtons, usePayPalScriptReducer } from '@paypal/react-paypal-js'
import { useCartStore } from './useCartStore'

export function PayPalCheckout() {
  const { 
    cart,
    getDisplayCart,
    clearCart
  } = useCartStore()
  
  const [{ isPending, isResolved }] = usePayPalScriptReducer()
  const [isProcessing, setIsProcessing] = useState(false)
  const [hasMounted, setHasMounted] = useState(false)

  // Prevent hydration mismatch
  useEffect(() => {
    setHasMounted(true)
  }, [])

  if (!hasMounted || cart.length === 0) return null

  if (isPending) {
    return (
      <div className="space-y-3">
        <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
          <p className="text-xs text-blue-700 dark:text-blue-300">
            🔄 Loading PayPal...
          </p>
        </div>
      </div>
    )
  }

  if (!isResolved) {
    return (
      <div className="space-y-3">
        <div className="rounded-lg bg-red-50 p-3 dark:bg-red-900/20">
          <p className="text-xs text-red-700 dark:text-red-300">
            ⚠️ PayPal failed to load. Please refresh the page.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
        <p className="text-xs text-blue-700 dark:text-blue-300">
          {isProcessing ? (
            <>🔄 Processing payment...</>
          ) : (
            <>🔒 Secure checkout powered by PayPal</>
          )}
        </p>
      </div>
      
      <PayPalButtons
        style={{
          shape: 'pill',
          color: 'blue',
          layout: 'vertical',
          label: 'checkout',
        }}
        disabled={isProcessing}
        createOrder={async () => {
          if (isProcessing) {
            throw new Error('Order creation already in progress')
          }
          
          setIsProcessing(true)
          
          try {
            console.log('Creating PayPal order with items:', cart.length)
            
            const items = getDisplayCart().map(({ productId, quantity }) => ({ productId, quantity }))

            const response = await fetch('/api/paypal/create-order', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ items }),
            })

            if (!response.ok) {
              const error = await response.json()
              throw new Error(error.error || 'Failed to create order')
            }

            const { id } = await response.json()
            console.log('PayPal order created:', id)
            return id
          } catch (err) {
            console.error('Order creation error:', err)
            setIsProcessing(false)
            throw err
          }
        }}
        onApprove={async (data) => {
          try {
            console.log('Capturing PayPal order:', data.orderID)
            
            const response = await fetch('/api/paypal/capture-order', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ orderID: data.orderID }),
            })

            if (!response.ok) {
              const error = await response.json()
              throw new Error(error.error || 'Failed to capture order')
            }

            const { id } = await response.json()
            if (id !== data.orderID) throw new Error('Payment could not be confirmed')

            // Clear cart and redirect
            clearCart()
            setIsProcessing(false)
            window.location.href = `/shop?order=${encodeURIComponent(id)}`
          } catch (err) {
            console.error('Capture error:', err)
            setIsProcessing(false)
            alert('Payment could not be confirmed. Check your PayPal activity before trying again.')
          }
        }}
        onError={(err) => {
          console.error('PayPal error:', err)
          setIsProcessing(false)
          alert('An error occurred during checkout. Please try again.')
        }}
        onCancel={() => {
          console.log('Payment cancelled')
          setIsProcessing(false)
        }}
      />
    </div>
  )
}
