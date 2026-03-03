import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../utils/api'

export const useRazorpay = () => {
  const [processing, setProcessing] = useState(false)

  const initiatePayment = async ({ billId, amount, userInfo, onSuccess }) => {
    try {
      setProcessing(true)

      // Step 1: Create order on backend
      const orderRes = await api.post('/payments/create-order', { bill_id: billId })
      const { order_id, key_id } = orderRes.data

      // Step 2: Open Razorpay checkout
      const options = {
        key: key_id,
        amount: amount * 100,
        currency: 'INR',
        name: 'NewsPayX',
        description: 'Monthly Newspaper Subscription',
        image: '/logo.svg',
        order_id,
        handler: async (response) => {
          try {
            // Step 3: Verify payment
            await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              bill_id: billId,
            })
            toast.success('Payment successful! 🎉')
            onSuccess?.()
          } catch (err) {
            toast.error('Payment verification failed. Contact support.')
          } finally {
            setProcessing(false)
          }
        },
        prefill: {
          name: userInfo?.name || '',
          email: userInfo?.email || '',
          contact: userInfo?.phone || '',
        },
        theme: {
          color: '#2563eb',
        },
        modal: {
          ondismiss: () => {
            setProcessing(false)
            toast.error('Payment cancelled')
          },
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (response) => {
        toast.error(`Payment failed: ${response.error.description}`)
        setProcessing(false)
      })
      rzp.open()
    } catch (err) {
  console.error('Payment error:', err)
  const message = err.response?.data?.detail 
    || err.response?.data?.error 
    || 'Failed to initiate payment'
  toast.error(message)
  setProcessing(false)
}
  }
  

  return { initiatePayment, processing }
}
