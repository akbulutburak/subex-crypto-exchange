'use client'

import { useState } from 'react'

interface OrderbookLevel {
  price: string
  amount: string
  total: string
}

interface OrderbookData {
  bids: OrderbookLevel[]
  asks: OrderbookLevel[]
  timestamp: number
}

interface OrderBookProps {
  orderbook?: OrderbookData | null
}

export function OrderBook({ orderbook }: OrderBookProps) {
  const [precision, setPrecision] = useState(2)

  if (!orderbook || (!orderbook.bids.length && !orderbook.asks.length)) {
    return (
      <div className="text-center text-gray-600 dark:text-slate-400 py-8">
        No orderbook data available
      </div>
    )
  }

  const formatPrice = (price: string) => {
    return parseFloat(price).toFixed(precision)
  }

  const formatAmount = (amount: string) => {
    return parseFloat(amount).toFixed(4)
  }

  // Get max total for bar width calculation
  const maxBidsTotal = Math.max(...orderbook.bids.map(bid => parseFloat(bid.total)))
  const maxAsksTotal = Math.max(...orderbook.asks.map(ask => parseFloat(ask.total)))
  const maxTotal = Math.max(maxBidsTotal, maxAsksTotal)

  return (
    <div className="h-full flex flex-col">
      {/* Precision Selector */}
      <div className="flex items-center justify-between p-2 border-b border-gray-200 dark:border-slate-700/30 flex-shrink-0">
        <div className="text-xs text-gray-600 dark:text-slate-400">Precision</div>
        <select 
          value={precision}
          onChange={(e) => setPrecision(Number(e.target.value))}
          className="bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-xs px-2 py-1 rounded border border-gray-300 dark:border-slate-600"
        >
          <option value={2}>0.01</option>
          <option value={3}>0.001</option>
          <option value={4}>0.0001</option>
        </select>
      </div>

      {/* Headers */}
      <div className="grid grid-cols-3 gap-2 text-xs text-gray-600 dark:text-slate-400 font-medium p-2 border-b border-gray-200 dark:border-slate-700/30 flex-shrink-0">
        <div className="text-left">Price (USD)</div>
        <div className="text-right">Amount</div>
        <div className="text-right">Total</div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Asks (Sell Orders) - Red */}
        <div className="space-y-px p-1">
          {orderbook.asks.slice(0, 12).reverse().map((ask, index) => {
            const barWidth = (parseFloat(ask.total) / maxTotal) * 100
            return (
              <div key={index} className="relative">
                {/* Background bar */}
                <div 
                  className="absolute inset-0 bg-red-500/10"
                  style={{ width: `${barWidth}%` }}
                />
                {/* Content */}
                <div className="relative grid grid-cols-3 gap-2 text-xs py-1 px-1 hover:bg-gray-100 dark:hover:bg-slate-700/50 cursor-pointer">
                  <div className="text-red-500 dark:text-red-400 font-mono">{formatPrice(ask.price)}</div>
                  <div className="text-right text-gray-900 dark:text-white font-mono">{formatAmount(ask.amount)}</div>
                  <div className="text-right text-gray-600 dark:text-slate-300 font-mono">{formatAmount(ask.total)}</div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Spread */}
        {orderbook.bids.length > 0 && orderbook.asks.length > 0 && (
          <div className="text-center py-2 border-y border-gray-200 dark:border-slate-700/30 bg-gray-100 dark:bg-slate-800/50 flex-shrink-0">
            <div className="text-sm font-bold text-gray-900 dark:text-white">
              ${formatPrice(orderbook.asks[0]?.price || '0')}
            </div>
            <div className="text-xs text-gray-600 dark:text-slate-400">
              Spread: ${(parseFloat(orderbook.asks[0]?.price || '0') - parseFloat(orderbook.bids[0]?.price || '0')).toFixed(precision)}
            </div>
          </div>
        )}

        {/* Bids (Buy Orders) - Green */}
        <div className="space-y-px p-1">
          {orderbook.bids.slice(0, 12).map((bid, index) => {
            const barWidth = (parseFloat(bid.total) / maxTotal) * 100
            return (
              <div key={index} className="relative">
                {/* Background bar */}
                <div 
                  className="absolute inset-0 bg-green-500/10"
                  style={{ width: `${barWidth}%` }}
                />
                {/* Content */}
                <div className="relative grid grid-cols-3 gap-2 text-xs py-1 px-1 hover:bg-gray-100 dark:hover:bg-slate-700/50 cursor-pointer">
                  <div className="text-green-600 dark:text-green-400 font-mono">{formatPrice(bid.price)}</div>
                  <div className="text-right text-gray-900 dark:text-white font-mono">{formatAmount(bid.amount)}</div>
                  <div className="text-right text-gray-600 dark:text-slate-300 font-mono">{formatAmount(bid.total)}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}