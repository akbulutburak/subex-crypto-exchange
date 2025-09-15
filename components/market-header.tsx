'use client'

import { Link } from '@/navigation'
import { ArrowLeft, Star, TrendingUp, TrendingDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTranslations } from 'next-intl'

interface Ticker {
  marketId: string
  price: string
  change: string
  changePercent: string
  high: string
  low: string
  volume: string
  volumeBase: string
}

interface MarketHeaderProps {
  marketId: string
  ticker?: Ticker | null
}

export function MarketHeader({ marketId, ticker }: MarketHeaderProps) {
  const isPositive = ticker ? parseFloat(ticker.changePercent) >= 0 : false
  const t = useTranslations('markets')
  
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <Link href="/app/markets">
          <Button variant="ghost" size="sm" className="text-gray-500 dark:text-slate-400 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/20">
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('backToMarkets')}
          </Button>
        </Link>
        
        <div className="flex items-center space-x-2">
          <h1 className="text-3xl font-bold">{marketId}</h1>
          <Button variant="ghost" size="sm">
            <Star className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {ticker && (
        <div className="flex items-center space-x-8">
          <div className="text-right">
            <div className="text-sm text-slate-400">Price</div>
            <div className="text-2xl font-bold">${ticker.price}</div>
          </div>
          
          <div className="text-right">
            <div className="text-sm text-slate-400">24h Change</div>
            <div className={`text-lg font-semibold flex items-center ${
              isPositive ? 'text-green-400' : 'text-red-400'
            }`}>
              {isPositive ? (
                <TrendingUp className="w-4 h-4 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 mr-1" />
              )}
              {ticker.changePercent}%
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-sm text-slate-400">24h High</div>
            <div className="text-lg font-semibold">${ticker.high}</div>
          </div>
          
          <div className="text-right">
            <div className="text-sm text-slate-400">24h Low</div>
            <div className="text-lg font-semibold">${ticker.low}</div>
          </div>
          
          <div className="text-right">
            <div className="text-sm text-slate-400">24h Volume</div>
            <div className="text-lg font-semibold">{ticker.volume}</div>
          </div>
        </div>
      )}
    </div>
  )
}