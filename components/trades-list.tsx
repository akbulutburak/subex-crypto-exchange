'use client'

import { formatDistanceToNow } from 'date-fns'

interface Trade {
  id: string
  price: string
  amount: string
  side: 'buy' | 'sell'
  timestamp: number
}

interface TradesListProps {
  trades?: Trade[]
}

export function TradesList({ trades }: TradesListProps) {
  if (!trades || trades.length === 0) {
    return (
      <div className="text-center text-gray-600 dark:text-slate-400 py-8">
        No recent trades
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Headers */}
      <div className="grid grid-cols-4 gap-2 text-xs text-gray-600 dark:text-slate-400 font-medium p-2 border-b border-gray-200 dark:border-slate-700/30 flex-shrink-0">
        <div>Price (USD)</div>
        <div className="text-right">Amount</div>
        <div className="text-right">Total</div>
        <div className="text-right">Time</div>
      </div>

      {/* Trades List - Scrollable */}
      <div className="flex-1 overflow-y-auto">
        {trades.map((trade) => {
          const total = (parseFloat(trade.price) * parseFloat(trade.amount)).toFixed(2)
          const timeAgo = formatDistanceToNow(new Date(trade.timestamp), { addSuffix: true })
          
          return (
            <div 
              key={trade.id}
              className="grid grid-cols-4 gap-2 text-xs py-1 px-2 hover:bg-gray-100 dark:hover:bg-slate-700/30"
            >
              <div className={`font-mono ${
                trade.side === 'buy' ? 'text-green-400' : 'text-red-400'
              }`}>
                ${parseFloat(trade.price).toFixed(2)}
              </div>
              <div className="text-right text-gray-900 dark:text-white font-mono">
                {parseFloat(trade.amount).toFixed(4)}
              </div>
              <div className="text-right text-gray-600 dark:text-slate-300 font-mono">
                ${total}
              </div>
              <div className="text-right text-gray-500 dark:text-slate-400 text-xs">
                {timeAgo.replace('about ', '').replace(' ago', '')}
              </div>
            </div>
          )
        })}
      </div>

      {/* Trade Summary */}
      <div className="p-2 border-t border-gray-200 dark:border-slate-700/30 flex-shrink-0 bg-gray-100 dark:bg-slate-800/50">
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <div className="text-gray-600 dark:text-slate-400">Total</div>
            <div className="font-semibold text-gray-900 dark:text-white">{trades.length}</div>
          </div>
          <div>
            <div className="text-gray-600 dark:text-slate-400">Last</div>
            <div className={`font-semibold ${
              trades[0]?.side === 'buy' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
            }`}>
              ${trades[0] ? parseFloat(trades[0].price).toFixed(2) : '0.00'}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}