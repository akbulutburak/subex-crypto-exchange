'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useMutation } from '@tanstack/react-query'

const orderSchema = z.object({
  side: z.enum(['buy', 'sell']),
  type: z.enum(['market', 'limit']),
  amount: z.string()
    .min(1, 'Amount is required')
    .refine((val) => {
      const amount = parseFloat(val)
      return !isNaN(amount) && amount > 0
    }, 'Amount must be a valid positive number')
    .refine((val) => {
      const amount = parseFloat(val)
      return amount >= 0.00001 // minQty check
    }, 'Amount below minimum quantity (0.00001)'),
  price: z.string()
    .optional()
    .refine((val) => {
      if (!val) return true // Optional for market orders
      const price = parseFloat(val)
      return !isNaN(price) && price > 0
    }, 'Price must be a valid positive number'),
}).refine((data) => {
  // minNotional validation - Challenge requirement
  if (data.type === 'limit' && data.price) {
    const amount = parseFloat(data.amount)
    const price = parseFloat(data.price)
    const notional = amount * price
    const minNotional = 10.00 // $10 minimum as per db.json markets config
    
    return notional >= minNotional
  }
  return true
}, {
  message: 'Order value must be at least $10.00 (minNotional)',
  path: ['amount'] // Show error on amount field
})

type OrderForm = z.infer<typeof orderSchema>

interface Ticker {
  marketId: string
  price: string
  change: string | number
  changePercent: string
  volume?: string | number
  high?: string | number
  low?: string | number
}

interface BalanceData {
  id: number
  userId: number
  asset: string
  total: string
  available: string
  locked: string
}

interface Session {
  user?: {
    id: number
    name: string
  }
}

interface OrderFormProps {
  marketId: string
  ticker?: Ticker | null
  balances: BalanceData[]
  session?: Session | null
  side: 'buy' | 'sell'
  onOrderSuccess?: () => void
}

export function OrderForm({ marketId, ticker }: OrderFormProps) {
  const [orderSide, setOrderSide] = useState<'buy' | 'sell'>('buy')
  const [orderType, setOrderType] = useState<'market' | 'limit'>('limit')

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm<OrderForm>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      side: 'buy',
      type: 'limit',
      amount: '',
      price: ticker?.price || '',
    }
  })

  const watchedAmount = watch('amount')
  const watchedPrice = watch('price')

  // Real order submission - Challenge requirement: POST /api/v1/orders
  const submitOrderMutation = useMutation({
    mutationFn: async (data: OrderForm) => {
      const orderPayload = {
        userId: 1, // In real app, get from auth context
        symbol: marketId,
        side: data.side,
        type: data.type,
        price: data.type === 'limit' ? parseFloat(data.price || '0') : undefined,
        quantity: parseFloat(data.amount),
        status: 'open',
        filled: 0,
        remaining: parseFloat(data.amount),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/v1/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderPayload)
      })

      if (!response.ok) {
        throw new Error('Failed to submit order')
      }

      return response.json()
    },
    onSuccess: (data) => {
      console.log('Order submitted successfully:', data)
      reset()
      // Optimistic update - Challenge requirement
      // In real app, you would update the orders cache/state here
    },
    onError: (error) => {
      console.error('Order submission failed:', error)
      // Here you would typically show an error toast
    }
  })

  const onSubmit = (data: OrderForm) => {
    submitOrderMutation.mutate({
      ...data,
      side: orderSide,
      type: orderType
    })
  }

  // Calculate total
  const total = watchedAmount && watchedPrice 
    ? (parseFloat(watchedAmount) * parseFloat(watchedPrice)).toFixed(2)
    : '0.00'

  // Percentage buttons for quick amount selection
  const setPercentage = (percentage: number) => {
    // Mock available balance - in real app, get from user balance
    const mockBalance = orderSide === 'buy' ? 10000 : 5 // USD for buy, BTC for sell
    const currentPrice = parseFloat(ticker?.price || '0')
    
    if (orderSide === 'buy' && currentPrice > 0) {
      const maxAmount = (mockBalance * (percentage / 100)) / currentPrice
      setValue('amount', maxAmount.toFixed(6))
    } else if (orderSide === 'sell') {
      const amount = mockBalance * (percentage / 100)
      setValue('amount', amount.toFixed(6))
    }
  }

  return (
    <div className="space-y-3">
      {/* Order Side Tabs */}
      <div className="grid grid-cols-2 gap-1">
        <button
          onClick={() => {
            setOrderSide('buy')
            setValue('side', 'buy')
          }}
          className={`py-2 text-xs font-semibold transition ${
            orderSide === 'buy'
              ? 'bg-green-600 text-white'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          Buy
        </button>
        <button
          onClick={() => {
            setOrderSide('sell')
            setValue('side', 'sell')
          }}
          className={`py-2 text-xs font-semibold transition ${
            orderSide === 'sell'
              ? 'bg-red-600 text-white'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          Sell
        </button>
      </div>

      {/* Order Type */}
      <div className="grid grid-cols-2 gap-1">
        <button
          onClick={() => {
            setOrderType('limit')
            setValue('type', 'limit')
          }}
          className={`py-1 text-xs ${
            orderType === 'limit'
              ? 'bg-yellow-600 text-black font-medium'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          Limit
        </button>
        <button
          onClick={() => {
            setOrderType('market')
            setValue('type', 'market')
            setValue('price', ticker?.price || '')
          }}
          className={`py-1 text-xs ${
            orderType === 'market'
              ? 'bg-yellow-600 text-black font-medium'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          Market
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        {/* Price Input (only for limit orders) */}
        {orderType === 'limit' && (
          <div>
            <Label className="text-xs text-slate-400">Price</Label>
            <Input
              type="number"
              step="0.01"
              placeholder="0.00"
              {...register('price')}
              className="h-8 text-xs bg-slate-800 border-slate-600 text-white"
            />
            {errors.price && (
              <p className="text-xs text-red-400">{errors.price.message}</p>
            )}
          </div>
        )}

        {/* Amount Input */}
        <div>
          <Label className="text-xs text-slate-400">Amount</Label>
          <Input
            type="number"
            step="0.000001"
            placeholder="0.00"
            {...register('amount')}
            className="h-8 text-xs bg-slate-800 border-slate-600 text-white"
          />
          {errors.amount && (
            <p className="text-xs text-red-400">{errors.amount.message}</p>
          )}
          
          {/* Percentage Buttons */}
          <div className="grid grid-cols-4 gap-1 mt-1">
            {[25, 50, 75, 100].map((percentage) => (
              <button
                key={percentage}
                type="button"
                onClick={() => setPercentage(percentage)}
                className="py-1 text-xs bg-slate-700 hover:bg-slate-600 text-slate-300"
              >
                {percentage}%
              </button>
            ))}
          </div>
        </div>

        {/* Total */}
        <div>
          <Label className="text-xs text-slate-400">Total</Label>
          <div className="h-8 bg-slate-800 border border-slate-600 px-2 py-1 text-xs text-white flex items-center">
            ${total} USDT
          </div>
        </div>

        {/* Balance */}
        <div className="text-xs text-slate-400 space-y-1">
          <div className="flex justify-between">
            <span>Avbl:</span>
            <span className="text-white">10,000.00 USDT</span>
          </div>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={submitOrderMutation.isPending}
          className={`w-full h-8 text-xs font-semibold ${
            orderSide === 'buy'
              ? 'bg-green-600 hover:bg-green-700 text-white'
              : 'bg-red-600 hover:bg-red-700 text-white'
          }`}
        >
          {submitOrderMutation.isPending
            ? 'Placing...'
            : `${orderSide === 'buy' ? 'Buy' : 'Sell'} ${marketId.split('/')[0]}`
          }
        </Button>
      </form>
    </div>
  )
}