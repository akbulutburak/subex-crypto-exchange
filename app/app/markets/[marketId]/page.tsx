'use client'

import { useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useSession } from '@/hooks/useSession'
import { useTranslation } from '@/hooks/useTranslation'
import { useMarketData } from '@/hooks/useMarketData'
import { useOrderFormReducer } from '@/hooks/useOrderFormReducer'
import { TradingChart } from '@/components/trading-chart'
import { OrderBook } from '@/components/orderbook'
import { TradesList } from '@/components/trades-list'
import { motion } from 'framer-motion'
import { ArrowLeft, TrendingUp, TrendingDown, Volume2, Clock } from 'lucide-react'
import { Link } from '@/navigation'
import { Button } from '@/components/ui/button'
import { getCryptoLogo } from '@/lib/constants/crypto-logos'

type OrderType = 'market' | 'limit' | 'stop'

interface BalanceData {
  id: number
  userId: number
  asset: string
  total: string
  available: string
  locked: string
}

export default function MarketTradePage() {
  const params = useParams()
  const marketId = params.marketId as string
  const { data: session } = useSession()
  const { t } = useTranslation()
  
  // Order form state machines
  const buyOrderForm = useOrderFormReducer()
  const sellOrderForm = useOrderFormReducer()
  
  // Order type states with reducer sync
  const [buyOrderType, setBuyOrderType] = useState<OrderType>('market')
  const [sellOrderType, setSellOrderType] = useState<OrderType>('market')
  
  // Sync order types with reducers
  useEffect(() => {
    buyOrderForm.actions.setOrderType(buyOrderType)
  }, [buyOrderType]) // Removed buyOrderForm.actions from dependencies
  
  useEffect(() => {
    sellOrderForm.actions.setOrderType(sellOrderType)
  }, [sellOrderType]) // Removed sellOrderForm.actions from dependencies
  
  // Balance states
  const [balances, setBalances] = useState<BalanceData[]>([])
  const [isLoadingBalances, setIsLoadingBalances] = useState(true)
  
  // Session'dan userId'yi al
  const userId = session?.user?.id
  
  // Order submission handlers
  const handleBuyOrder = async () => {
    if (!session?.user?.id || buyOrderForm.computed.isSubmitting) return
    
    try {
      buyOrderForm.actions.startSubmit()
      
      const orderData = {
        marketId,
        symbol: marketId, // Add symbol field for compatibility
        side: 'buy',
        type: buyOrderType,
        amount: buyOrderForm.state.data.amount,
        quantity: buyOrderForm.state.data.amount, // Add quantity field for compatibility
        price: buyOrderType === 'market' ? undefined : buyOrderForm.state.data.price,
        status: 'open', // Default status for new orders
        userId: session.user.id
      }
      
      const response = await fetch('http://localhost:7070/api/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      })
      
      if (response.ok) {
        buyOrderForm.actions.submitSuccess()
        // Reset form after success
        setTimeout(() => {
          buyOrderForm.actions.reset()
        }, 2000)
      } else {
        const errorData = await response.json()
        buyOrderForm.actions.submitError(errorData.message || 'Order failed')
      }
    } catch (error) {
      buyOrderForm.actions.submitError('Network error')
    }
  }
  
  const handleSellOrder = async () => {
    if (!session?.user?.id || sellOrderForm.computed.isSubmitting) return
    
    try {
      sellOrderForm.actions.startSubmit()
      
      const orderData = {
        marketId,
        symbol: marketId, // Add symbol field for compatibility
        side: 'sell',
        type: sellOrderType,
        amount: sellOrderForm.state.data.amount,
        quantity: sellOrderForm.state.data.amount, // Add quantity field for compatibility
        price: sellOrderType === 'market' ? undefined : sellOrderForm.state.data.price,
        status: 'open', // Default status for new orders
        userId: session.user.id
      }
      
      const response = await fetch('http://localhost:7070/api/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      })
      
      if (response.ok) {
        sellOrderForm.actions.submitSuccess()
        // Reset form after success
        setTimeout(() => {
          sellOrderForm.actions.reset()
        }, 2000)
      } else {
        const errorData = await response.json()
        sellOrderForm.actions.submitError(errorData.message || 'Order failed')
      }
    } catch (error) {
      sellOrderForm.actions.submitError('Network error')
    }
  }

  // Fetch user balances
  useEffect(() => {
    const fetchBalances = async () => {
      try {
        setIsLoadingBalances(true)
        const response = await fetch(`http://localhost:7070/api/v1/users/${userId}/balances`)
        if (response.ok) {
          const balanceData: BalanceData[] = await response.json()
          setBalances(balanceData)
        }
      } catch (error) {
        console.error('Failed to fetch balances:', error)
      } finally {
        setIsLoadingBalances(false)
      }
    }

    // Sadece session yüklendiğinde ve userId varsa fetch et
    if (session && userId) {
      fetchBalances()
    } else if (session && !userId) {
      // Session var ama userId yok - error state
      setIsLoadingBalances(false)
    }
  }, [session, userId])
  
  // Get current coin and base currency balances from API data
  const baseCoin = marketId.split('-')[0]
  const quoteCoin = marketId.split('-')[1]
  
  const baseCoinBalance = balances.find(b => b.asset === baseCoin)
  const quoteCoinBalance = balances.find(b => b.asset === quoteCoin)
  
  const baseCoinAvailable = parseFloat(baseCoinBalance?.available || '0')
  const quoteCoinAvailable = parseFloat(quoteCoinBalance?.available || '0')
  
  const { orderbook, trades, candles, ticker, isLoading } = useMarketData(marketId)

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-900 text-gray-900 dark:text-white transition-colors duration-200">
        <div className="animate-pulse">
          <div className="h-20 bg-gray-200 dark:bg-slate-800 mb-4"></div>
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-8">
                <div className="h-96 bg-gray-200 dark:bg-slate-800 rounded-lg mb-6"></div>
                <div className="h-64 bg-gray-200 dark:bg-slate-800 rounded-lg"></div>
              </div>
              <div className="col-span-4 space-y-6">
                <div className="h-64 bg-gray-200 dark:bg-slate-800 rounded-lg"></div>
                <div className="h-48 bg-gray-200 dark:bg-slate-800 rounded-lg"></div>
                <div className="h-32 bg-gray-200 dark:bg-slate-800 rounded-lg"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const isPositive = ticker ? parseFloat(ticker.changePercent || '0') >= 0 : false

  // Safe parse functions to avoid NaN
  const safeParseFloat = (value: string | undefined, fallback: number = 0): number => {
    if (!value) return fallback
    const parsed = parseFloat(value)
    return isNaN(parsed) ? fallback : parsed
  }

  const formatPrice = (price: string | undefined): string => {
    const parsed = safeParseFloat(price)
    return parsed.toLocaleString()
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-gray-900 dark:text-white transition-colors duration-200">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm sticky top-16 z-30">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/app/markets">
                <Button variant="ghost" size="sm" className="text-gray-500 dark:text-slate-400 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/20">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  {t('Markets')}
                </Button>
              </Link>
              
              {ticker && (
                <div className="flex items-center space-x-6">
                  <div className="flex items-center space-x-3">
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white">{marketId}</h1>
                    <span className="text-lg font-semibold text-gray-900 dark:text-white">${formatPrice(ticker.price)}</span>
                    <span className={`text-sm ${isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                      {isPositive ? '+' : ''}{safeParseFloat(ticker.changePercent).toFixed(2)}%
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-6 text-xs text-gray-500 dark:text-slate-400">
                    <div>
                      <span className="text-gray-900 dark:text-white">${formatPrice(ticker.high)}</span>
                      <span className="ml-1">{t('24h High')}</span>
                    </div>
                    <div>
                      <span className="text-gray-900 dark:text-white">${formatPrice(ticker.low)}</span>
                      <span className="ml-1">{t('24h Low')}</span>
                    </div>
                    <div>
                      <span className="text-gray-900 dark:text-white">{(safeParseFloat(ticker.volume) / 1000000).toFixed(1)}M</span>
                      <span className="ml-1">{t('24h Volume')}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Perfect Binance Layout */}
      <div className="flex flex-col h-[calc(100vh-130px)]">
        {/* Top Section */}
        <div className="flex-1 grid grid-cols-12 gap-1 p-1 min-h-0">
          {/* Left Side - Order Book */}
          <div className="col-span-3 bg-white dark:bg-slate-900/95 border border-gray-200 dark:border-slate-700/30 rounded">
            <div className="h-full flex flex-col">
              <div className="p-3 border-b border-gray-200 dark:border-slate-700/30 flex-shrink-0">
                <h3 className="text-sm font-medium text-gray-700 dark:text-slate-300">{t('Order Book')}</h3>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <OrderBook orderbook={orderbook} />
              </div>
            </div>
          </div>

          {/* Center - Chart + Buy/Sell Cards */}
          <div className="col-span-6 flex flex-col gap-1">
            {/* Chart Section */}
            <div className="flex-1 bg-white dark:bg-slate-900/95 border border-gray-200 dark:border-slate-700/30 rounded">
              <div className="h-full flex flex-col">

                {/* Chart Content */}
                <div className="flex-1 min-h-0 p-2">
                  <TradingChart data={candles} marketId={marketId} />
                </div>
              </div>
            </div>

            {/* Buy/Sell Order Cards - Enhanced */}
            <div className="h-72 grid grid-cols-2 gap-1">
              {/* Buy Card - Interactive */}
              <div className="bg-white dark:bg-slate-900/95 border border-gray-200 dark:border-slate-700/30 rounded">
                <div className="h-full flex flex-col">
                  <div className="p-3 border-b border-gray-200 dark:border-slate-700/30 flex-shrink-0">
                    <h3 className="text-sm font-medium text-green-600 dark:text-green-400" id="buy-order-form">
                      {t('Buy')} {marketId.split('-')[0]}
                    </h3>
                  </div>
                  <div className="flex-1 p-3 space-y-3" role="form" aria-labelledby="buy-order-form">
                    {/* Order Type Tabs */}
                    <div className="flex bg-gray-100 dark:bg-slate-800 rounded p-1 text-xs" role="tablist" aria-label="Order type selection">
                      <button 
                        onClick={() => setBuyOrderType('market')}
                        role="tab"
                        aria-selected={buyOrderType === 'market'}
                        aria-controls="buy-order-fields"
                        tabIndex={buyOrderType === 'market' ? 0 : -1}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setBuyOrderType('market')
                          }
                        }}
                        className={`flex-1 py-1.5 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 ${
                          buyOrderType === 'market' 
                            ? 'bg-green-600 text-white' 
                            : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        Market
                      </button>
                      <button 
                        onClick={() => setBuyOrderType('limit')}
                        role="tab"
                        aria-selected={buyOrderType === 'limit'}
                        aria-controls="buy-order-fields"
                        tabIndex={buyOrderType === 'limit' ? 0 : -1}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setBuyOrderType('limit')
                          }
                        }}
                        className={`flex-1 py-1.5 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 ${
                          buyOrderType === 'limit' 
                            ? 'bg-green-600 text-white' 
                            : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        Limit
                      </button>
                      <button 
                        onClick={() => setBuyOrderType('stop')}
                        role="tab"
                        aria-selected={buyOrderType === 'stop'}
                        aria-controls="buy-order-fields"
                        tabIndex={buyOrderType === 'stop' ? 0 : -1}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setBuyOrderType('stop')
                          }
                        }}
                        className={`flex-1 py-1.5 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 ${
                          buyOrderType === 'stop' 
                            ? 'bg-green-600 text-white' 
                            : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        Stop
                      </button>
                    </div>
                    
                    <div className="space-y-3 text-xs" id="buy-order-fields" role="tabpanel">
                      {/* Stop Price - Only for Stop Orders */}
                      {buyOrderType === 'stop' && (
                        <div>
                          <label htmlFor="buy-stop-price" className="text-gray-600 dark:text-slate-400 block mb-1">
                            {t('Stop Price')}
                          </label>
                          <input 
                            id="buy-stop-price"
                            type="text" 
                            className="w-full bg-gray-100 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded px-3 py-2 text-gray-900 dark:text-white text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20" 
                            placeholder="0.00"
                            aria-label={`Stop price for ${marketId.split('-')[0]} buy order`}
                            aria-describedby="buy-stop-price-help"
                            value={buyOrderForm.state.data.stopPrice}
                            onChange={(e) => buyOrderForm.actions.setField('stopPrice', e.target.value)}
                          />
                          <div id="buy-stop-price-help" className="sr-only">
                            Enter the stop price to trigger your buy order
                          </div>
                        </div>
                      )}
                      
                      {/* Price - Disabled for Market Orders */}
                      <div>
                        <label htmlFor="buy-price" className="text-gray-600 dark:text-slate-400 block mb-1">
                          {t('Price')}
                        </label>
                        <input 
                          id="buy-price"
                          type="text" 
                          disabled={buyOrderType === 'market'}
                          className={`w-full rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 ${
                            buyOrderType === 'market'
                              ? 'bg-gray-200 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 text-gray-500 dark:text-slate-500 cursor-not-allowed'
                              : 'bg-gray-100 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 text-gray-900 dark:text-white focus:border-green-500'
                          }`}
                          placeholder={buyOrderType === 'market' ? 'Market Price' : '0.00'}
                          aria-label={`${buyOrderType === 'market' ? 'Market price (automatic)' : 'Limit price'} for ${marketId.split('-')[0]} buy order`}
                          aria-describedby="buy-price-help"
                          value={buyOrderType === 'market' ? 'Market Price' : buyOrderForm.state.data.price}
                          onChange={(e) => buyOrderForm.actions.setField('price', e.target.value)}
                          readOnly={buyOrderType === 'market'}
                        />
                        <div id="buy-price-help" className="sr-only">
                          {buyOrderType === 'market' 
                            ? 'Market orders execute at current market price' 
                            : 'Enter your desired buy price per coin'}
                        </div>
                      </div>
                      
                      <div>
                        <label htmlFor="buy-amount" className="text-gray-600 dark:text-slate-400 block mb-1">
                          {t('Amount')} ({marketId.split('-')[0]})
                        </label>
                        <input 
                          id="buy-amount"
                          type="text" 
                          className="w-full bg-gray-100 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded px-3 py-2 text-gray-900 dark:text-white text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20" 
                          placeholder="0.00"
                          aria-label={`Amount of ${marketId.split('-')[0]} to buy`}
                          aria-describedby="buy-amount-help"
                          aria-required="true"
                          value={buyOrderForm.state.data.amount}
                          onChange={(e) => buyOrderForm.actions.setField('amount', e.target.value)}
                        />
                        <div id="buy-amount-help" className="sr-only">
                          Enter the quantity of {marketId.split('-')[0]} you want to purchase
                        </div>
                      </div>
                      
                      <div>
                        <label htmlFor="buy-total" className="text-gray-600 dark:text-slate-400 block mb-1">
                          {t('Total')} (USDT)
                        </label>
                        <input 
                          id="buy-total"
                          type="text" 
                          className="w-full bg-gray-100 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded px-3 py-2 text-gray-900 dark:text-white text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20" 
                          placeholder="0.00"
                          aria-label="Total cost in USDT for buy order"
                          aria-describedby="buy-total-help"
                          value={buyOrderForm.state.data.total}
                          onChange={(e) => buyOrderForm.actions.setField('total', e.target.value)}
                        />
                        <div id="buy-total-help" className="sr-only">
                          Total amount in USDT you will spend on this purchase
                        </div>
                      </div>
                      
                      {/* Percentage Buttons */}
                      <div className="flex gap-1 text-xs" role="group" aria-label="Quick percentage selection for buy order">
                        <button 
                          className="flex-1 py-1 border border-gray-300 dark:border-slate-600 rounded text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20"
                          aria-label="Use 25% of available balance"
                          onClick={() => {
                            // Calculate 25% of available balance
                            const amount = (quoteCoinAvailable * 0.25).toString()
                            buyOrderForm.actions.setField('total', amount)
                          }}
                        >
                          25%
                        </button>
                        <button 
                          className="flex-1 py-1 border border-gray-300 dark:border-slate-600 rounded text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20"
                          aria-label="Use 50% of available balance"
                          onClick={() => {
                            const amount = (quoteCoinAvailable * 0.5).toString()
                            buyOrderForm.actions.setField('total', amount)
                          }}
                        >
                          50%
                        </button>
                        <button 
                          className="flex-1 py-1 border border-gray-300 dark:border-slate-600 rounded text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20"
                          aria-label="Use 75% of available balance"
                          onClick={() => {
                            const amount = (quoteCoinAvailable * 0.75).toString()
                            buyOrderForm.actions.setField('total', amount)
                          }}
                        >
                          75%
                        </button>
                        <button 
                          className="flex-1 py-1 border border-gray-300 dark:border-slate-600 rounded text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20"
                          aria-label="Use 100% of available balance"
                          onClick={() => {
                            const amount = quoteCoinAvailable.toString()
                            buyOrderForm.actions.setField('total', amount)
                          }}
                        >
                          100%
                        </button>
                      </div>
                    </div>
                    
                    {/* Available Balance */}
                    <div className="text-xs text-gray-600 dark:text-slate-400 bg-gray-100 dark:bg-slate-800/50 rounded p-2">
                      <div className="flex justify-between">
                        <span>{t('Available:')}</span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {!session ? (
                            <span className="text-gray-500 dark:text-slate-500">{t('Login required')}</span>
                          ) : isLoadingBalances ? (
                            <span className="animate-pulse">{t('Loading...')}</span>
                          ) : (
                            `${quoteCoinAvailable.toLocaleString()} ${quoteCoin}`
                          )}
                        </span>
                      </div>
                    </div>
                    
                    {/* Error State */}
                    {buyOrderForm.computed.hasError && (
                      <div 
                        className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded p-2"
                        role="alert"
                        aria-live="assertive"
                        aria-atomic="true"
                      >
                        {buyOrderForm.state.error}
                      </div>
                    )}
                    
                    {/* Success State */}
                    {buyOrderForm.computed.isSuccess && (
                      <div 
                        className="text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 rounded p-2"
                        role="status"
                        aria-live="polite"
                        aria-atomic="true"
                      >
                        Order submitted successfully!
                      </div>
                    )}
                    
                    <button 
                      onClick={handleBuyOrder}
                      disabled={!buyOrderForm.computed.canSubmit || !session}
                      aria-label={`Submit buy order for ${marketId.split('-')[0]}`}
                      aria-describedby="buy-order-status"
                      aria-busy={buyOrderForm.computed.isSubmitting}
                      className={`w-full py-2.5 rounded font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-green-500/20 ${
                        buyOrderForm.computed.isSubmitting
                          ? 'bg-green-400 cursor-not-allowed'
                          : !session || !buyOrderForm.computed.canSubmit
                          ? 'bg-gray-400 cursor-not-allowed'
                          : 'bg-green-600 hover:bg-green-700'
                      } text-white`}
                    >
                      <span id="buy-order-status">
                        {buyOrderForm.computed.isSubmitting ? (
                          <span className="flex items-center justify-center">
                            <svg className="animate-spin -ml-1 mr-2 h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Submitting...
                          </span>
                        ) : (
                          `${t('Buy')} ${marketId.split('-')[0]}`
                        )}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Sell Card - Interactive */}
              <div className="bg-white dark:bg-slate-900/95 border border-gray-200 dark:border-slate-700/30 rounded">
                <div className="h-full flex flex-col">
                  <div className="p-3 border-b border-gray-200 dark:border-slate-700/30 flex-shrink-0">
                    <h3 className="text-sm font-medium text-red-600 dark:text-red-400">{t('Sell')} {marketId.split('-')[0]}</h3>
                  </div>
                  <div className="flex-1 p-3 space-y-3">
                    {/* Order Type Tabs */}
                    <div className="flex bg-gray-100 dark:bg-slate-800 rounded p-1 text-xs">
                      <button 
                        onClick={() => setSellOrderType('market')}
                        className={`flex-1 py-1.5 rounded transition-colors ${
                          sellOrderType === 'market' 
                            ? 'bg-red-600 text-white' 
                            : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        Market
                      </button>
                      <button 
                        onClick={() => setSellOrderType('limit')}
                        className={`flex-1 py-1.5 rounded transition-colors ${
                          sellOrderType === 'limit' 
                            ? 'bg-red-600 text-white' 
                            : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        Limit
                      </button>
                      <button 
                        onClick={() => setSellOrderType('stop')}
                        className={`flex-1 py-1.5 rounded transition-colors ${
                          sellOrderType === 'stop' 
                            ? 'bg-red-600 text-white' 
                            : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        Stop
                      </button>
                    </div>
                    
                    <div className="space-y-3 text-xs">
                      {/* Stop Price - Only for Stop Orders */}
                      {sellOrderType === 'stop' && (
                        <div>
                          <label className="text-gray-600 dark:text-slate-400 block mb-1">{t('Stop Price')}</label>
                          <input 
                            type="text" 
                            className="w-full bg-gray-100 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded px-3 py-2 text-gray-900 dark:text-white text-sm focus:border-red-500 focus:outline-none" 
                            placeholder="0.00"
                            value={sellOrderForm.state.data.stopPrice}
                            onChange={(e) => sellOrderForm.actions.setField('stopPrice', e.target.value)}
                          />
                        </div>
                      )}
                      
                      {/* Price - Disabled for Market Orders */}
                      <div>
                        <label className="text-gray-600 dark:text-slate-400 block mb-1">{t('Price')}</label>
                        <input 
                          type="text" 
                          disabled={sellOrderType === 'market'}
                          className={`w-full rounded px-3 py-2 text-sm focus:outline-none ${
                            sellOrderType === 'market'
                              ? 'bg-gray-200 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 text-gray-500 dark:text-slate-500 cursor-not-allowed'
                              : 'bg-gray-100 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 text-gray-900 dark:text-white focus:border-red-500'
                          }`}
                          placeholder={sellOrderType === 'market' ? t('Market Price') : '0.00'}
                          value={sellOrderType === 'market' ? t('Market Price') : sellOrderForm.state.data.price}
                          onChange={(e) => sellOrderForm.actions.setField('price', e.target.value)}
                          readOnly={sellOrderType === 'market'}
                        />
                      </div>
                      
                      <div>
                        <label className="text-gray-600 dark:text-slate-400 block mb-1">Amount ({marketId.split('-')[0]})</label>
                        <input 
                          type="text" 
                          className="w-full bg-gray-100 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded px-3 py-2 text-gray-900 dark:text-white text-sm focus:border-red-500 focus:outline-none" 
                          placeholder="0.00"
                          value={sellOrderForm.state.data.amount}
                          onChange={(e) => sellOrderForm.actions.setField('amount', e.target.value)}
                        />
                      </div>
                      
                      <div>
                        <label className="text-gray-600 dark:text-slate-400 block mb-1">Total (USDT)</label>
                        <input 
                          type="text" 
                          className="w-full bg-gray-100 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded px-3 py-2 text-gray-900 dark:text-white text-sm focus:border-red-500 focus:outline-none" 
                          placeholder="0.00"
                          value={sellOrderForm.state.data.total}
                          onChange={(e) => sellOrderForm.actions.setField('total', e.target.value)}
                        />
                      </div>
                      
                      {/* Percentage Buttons */}
                      <div className="flex gap-1 text-xs">
                        <button className="flex-1 py-1 border border-gray-300 dark:border-slate-600 rounded text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:border-red-500">25%</button>
                        <button className="flex-1 py-1 border border-gray-300 dark:border-slate-600 rounded text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:border-red-500">50%</button>
                        <button className="flex-1 py-1 border border-gray-300 dark:border-slate-600 rounded text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:border-red-500">75%</button>
                        <button className="flex-1 py-1 border border-gray-300 dark:border-slate-600 rounded text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:border-red-500">100%</button>
                      </div>
                    </div>
                    
                    {/* Available Balance */}
                    <div className="text-xs text-gray-600 dark:text-slate-400 bg-gray-100 dark:bg-slate-800/50 rounded p-2">
                      <div className="flex justify-between">
                        <span>Available:</span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {isLoadingBalances ? (
                            <span className="animate-pulse">{t('Loading...')}</span>
                          ) : (
                            `${baseCoinAvailable.toFixed(8)} ${baseCoin}`
                          )}
                        </span>
                      </div>
                    </div>
                    
                    {/* Error State */}
                    {sellOrderForm.computed.hasError && (
                      <div className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded p-2">
                        {sellOrderForm.state.error}
                      </div>
                    )}
                    
                    {/* Success State */}
                    {sellOrderForm.computed.isSuccess && (
                      <div className="text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 rounded p-2">
                        Order submitted successfully!
                      </div>
                    )}
                    
                    <button 
                      onClick={handleSellOrder}
                      disabled={!sellOrderForm.computed.canSubmit || !session}
                      className={`w-full py-2.5 rounded font-medium transition-colors ${
                        sellOrderForm.computed.isSubmitting
                          ? 'bg-red-400 cursor-not-allowed'
                          : !session || !sellOrderForm.computed.canSubmit
                          ? 'bg-gray-400 cursor-not-allowed'
                          : 'bg-red-600 hover:bg-red-700'
                      } text-white`}
                    >
                      {sellOrderForm.computed.isSubmitting ? (
                        <span className="flex items-center justify-center">
                          <svg className="animate-spin -ml-1 mr-2 h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Submitting...
                        </span>
                      ) : (
                        `${t('Sell')} ${marketId.split('-')[0]}`
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Market Pairs, Recent Trades & Open Orders */}
          <div className="col-span-3 flex flex-col gap-1">
            {/* Market Pairs - Better Scroll Styling */}
            <div className="h-72 bg-white dark:bg-slate-900/95 border border-gray-200 dark:border-slate-700/30 rounded flex-shrink-0">
              <div className="h-full flex flex-col">
                <div className="p-3 border-b border-gray-200 dark:border-slate-700/30 flex-shrink-0">
                  <h3 className="text-sm font-medium text-gray-700 dark:text-slate-300">{t('Market Pairs')}</h3>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <div className="p-2 space-y-1 text-xs">
                  {/* Popular Cryptocurrency Pairs with Logos */}
                  <Link href={{ pathname: '/app/markets/[marketId]', params: { marketId: 'BTC-USDT' } }} className="flex justify-between items-center p-2 hover:bg-gray-100 dark:hover:bg-slate-800/50 rounded cursor-pointer">
                    <div className="flex items-center space-x-2">
                      <img src={getCryptoLogo('BTC')} alt="BTC" className="w-4 h-4" />
                      <span className="text-gray-900 dark:text-white font-medium">BTC/USDT</span>
                    </div>
                    <div className="text-right">
                      <div className="text-green-600 dark:text-green-400">+2.5%</div>
                      <div className="text-gray-500 dark:text-slate-400">$65,280</div>
                    </div>
                  </Link>
                  
                  <Link href={{ pathname: '/app/markets/[marketId]', params: { marketId: 'ETH-USDT' } }} className="flex justify-between items-center p-2 hover:bg-gray-100 dark:hover:bg-slate-800/50 rounded cursor-pointer">
                    <div className="flex items-center space-x-2">
                      <img src={getCryptoLogo('ETH')} alt="ETH" className="w-4 h-4" />
                      <span className="text-gray-900 dark:text-white font-medium">ETH/USDT</span>
                    </div>
                    <div className="text-right">
                      <div className="text-red-600 dark:text-red-400">-1.2%</div>
                      <div className="text-gray-500 dark:text-slate-400">$2,450</div>
                    </div>
                  </Link>

                  <Link href={{ pathname: '/app/markets/[marketId]', params: { marketId: 'BNB-USDT' } }} className="flex justify-between items-center p-2 hover:bg-gray-100 dark:hover:bg-slate-800/50 rounded cursor-pointer">
                    <div className="flex items-center space-x-2">
                      <img src={getCryptoLogo('BNB')} alt="BNB" className="w-4 h-4" />
                      <span className="text-gray-900 dark:text-white font-medium">BNB/USDT</span>
                    </div>
                    <div className="text-right">
                      <div className="text-green-600 dark:text-green-400">+0.8%</div>
                      <div className="text-gray-500 dark:text-slate-400">$420</div>
                    </div>
                  </Link>

                  <Link href={{ pathname: '/app/markets/[marketId]', params: { marketId: 'ADA-USDT' } }} className="flex justify-between items-center p-2 hover:bg-gray-100 dark:hover:bg-slate-800/50 rounded cursor-pointer">
                    <div className="flex items-center space-x-2">
                      <img src={getCryptoLogo('ADA')} alt="ADA" className="w-4 h-4" />
                      <span className="text-gray-900 dark:text-white font-medium">ADA/USDT</span>
                    </div>
                    <div className="text-right">
                      <div className="text-green-600 dark:text-green-400">+3.1%</div>
                      <div className="text-gray-500 dark:text-slate-400">$0.35</div>
                    </div>
                  </Link>

                  <Link href={{ pathname: '/app/markets/[marketId]', params: { marketId: 'SOL-USDT' } }} className="flex justify-between items-center p-2 hover:bg-gray-100 dark:hover:bg-slate-800/50 rounded cursor-pointer">
                    <div className="flex items-center space-x-2">
                      <img src={getCryptoLogo('SOL')} alt="SOL" className="w-4 h-4" />
                      <span className="text-gray-900 dark:text-white font-medium">SOL/USDT</span>
                    </div>
                    <div className="text-right">
                      <div className="text-red-600 dark:text-red-400">-0.5%</div>
                      <div className="text-gray-500 dark:text-slate-400">$145</div>
                    </div>
                  </Link>

                  <Link href={{ pathname: '/app/markets/[marketId]', params: { marketId: 'DOT-USDT' } }} className="flex justify-between items-center p-2 hover:bg-gray-100 dark:hover:bg-slate-800/50 rounded cursor-pointer">
                    <div className="flex items-center space-x-2">
                      <img src={getCryptoLogo('DOT')} alt="DOT" className="w-4 h-4" />
                      <span className="text-gray-900 dark:text-white font-medium">DOT/USDT</span>
                    </div>
                    <div className="text-right">
                      <div className="text-green-600 dark:text-green-400">+1.8%</div>
                      <div className="text-gray-500 dark:text-slate-400">$5.2</div>
                    </div>
                  </Link>

                  <Link href={{ pathname: '/app/markets/[marketId]', params: { marketId: 'AVAX-USDT' } }} className="flex justify-between items-center p-2 hover:bg-gray-100 dark:hover:bg-slate-800/50 rounded cursor-pointer">
                    <div className="flex items-center space-x-2">
                      <img src={getCryptoLogo('AVAX')} alt="AVAX" className="w-4 h-4" />
                      <span className="text-gray-900 dark:text-white font-medium">AVAX/USDT</span>
                    </div>
                    <div className="text-right">
                      <div className="text-green-600 dark:text-green-400">+2.3%</div>
                      <div className="text-gray-500 dark:text-slate-400">$28.5</div>
                    </div>
                  </Link>

                  <Link href={{ pathname: '/app/markets/[marketId]', params: { marketId: 'MATIC-USDT' } }} className="flex justify-between items-center p-2 hover:bg-gray-100 dark:hover:bg-slate-800/50 rounded cursor-pointer">
                    <div className="flex items-center space-x-2">
                      <img src={getCryptoLogo('MATIC')} alt="MATIC" className="w-4 h-4" />
                      <span className="text-gray-900 dark:text-white font-medium">MATIC/USDT</span>
                    </div>
                    <div className="text-right">
                      <div className="text-red-600 dark:text-red-400">-0.8%</div>
                      <div className="text-gray-500 dark:text-slate-400">$0.72</div>
                    </div>
                  </Link>

                  <Link href={{ pathname: '/app/markets/[marketId]', params: { marketId: 'LINK-USDT' } }} className="flex justify-between items-center p-2 hover:bg-gray-100 dark:hover:bg-slate-800/50 rounded cursor-pointer">
                    <div className="flex items-center space-x-2">
                      <img src={getCryptoLogo('LINK')} alt="LINK" className="w-4 h-4" />
                      <span className="text-gray-900 dark:text-white font-medium">LINK/USDT</span>
                    </div>
                    <div className="text-right">
                      <div className="text-green-600 dark:text-green-400">+1.5%</div>
                      <div className="text-gray-500 dark:text-slate-400">$14.8</div>
                    </div>
                  </Link>

                  <Link href={{ pathname: '/app/markets/[marketId]', params: { marketId: 'UNI-USDT' } }} className="flex justify-between items-center p-2 hover:bg-gray-100 dark:hover:bg-slate-800/50 rounded cursor-pointer">
                    <div className="flex items-center space-x-2">
                      <img src={getCryptoLogo('UNI')} alt="UNI" className="w-4 h-4" />
                      <span className="text-gray-900 dark:text-white font-medium">UNI/USDT</span>
                    </div>
                    <div className="text-right">
                      <div className="text-red-600 dark:text-red-400">-2.1%</div>
                      <div className="text-gray-500 dark:text-slate-400">$6.45</div>
                    </div>
                  </Link>

                  <Link href={{ pathname: '/app/markets/[marketId]', params: { marketId: 'LTC-USDT' } }} className="flex justify-between items-center p-2 hover:bg-gray-100 dark:hover:bg-slate-800/50 rounded cursor-pointer">
                    <div className="flex items-center space-x-2">
                      <img src={getCryptoLogo('LTC')} alt="LTC" className="w-4 h-4" />
                      <span className="text-gray-900 dark:text-white font-medium">LTC/USDT</span>
                    </div>
                    <div className="text-right">
                      <div className="text-green-600 dark:text-green-400">+0.9%</div>
                      <div className="text-gray-500 dark:text-slate-400">$68.2</div>
                    </div>
                  </Link>

                  <Link href={{ pathname: '/app/markets/[marketId]', params: { marketId: 'XRP-USDT' } }} className="flex justify-between items-center p-2 hover:bg-gray-100 dark:hover:bg-slate-800/50 rounded cursor-pointer">
                    <div className="flex items-center space-x-2">
                      <img src={getCryptoLogo('XRP')} alt="XRP" className="w-4 h-4" />
                      <span className="text-gray-900 dark:text-white font-medium">XRP/USDT</span>
                    </div>
                    <div className="text-right">
                      <div className="text-red-600 dark:text-red-400">-1.4%</div>
                      <div className="text-gray-500 dark:text-slate-400">$0.52</div>
                    </div>
                  </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Trades - Limited to 6 items */}
            <div className="h-44 bg-white dark:bg-slate-900/95 border border-gray-200 dark:border-slate-700/30 rounded flex-shrink-0">
              <div className="h-full flex flex-col">
                <div className="p-3 border-b border-gray-200 dark:border-slate-700/30 flex-shrink-0">
                  <h3 className="text-sm font-medium text-gray-700 dark:text-slate-300">{t('Recent Trades')}</h3>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <div className="p-2">
                    {/* Sample 6 trades */}
                    <div className="text-xs space-y-1">
                      <div className="grid grid-cols-3 gap-2 text-gray-500 dark:text-slate-400 font-medium pb-1 border-b border-gray-200 dark:border-slate-700/30">
                        <span>{t('Price')} (USD)</span>
                        <span>{t('Amount')}</span>
                        <span>{t('Time')}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 py-1 hover:bg-gray-100 dark:hover:bg-slate-800/30 rounded">
                        <span className="text-green-600 dark:text-green-400">$65420.50</span>
                        <span className="text-gray-900 dark:text-white">0.0500</span>
                        <span className="text-gray-500 dark:text-slate-400">1 day</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 py-1 hover:bg-gray-100 dark:hover:bg-slate-800/30 rounded">
                        <span className="text-red-600 dark:text-red-400">$65415.00</span>
                        <span className="text-gray-900 dark:text-white">0.1000</span>
                        <span className="text-gray-500 dark:text-slate-400">1 day</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 py-1 hover:bg-gray-100 dark:hover:bg-slate-800/30 rounded">
                        <span className="text-green-600 dark:text-green-400">$65430.25</span>
                        <span className="text-gray-900 dark:text-white">0.0750</span>
                        <span className="text-gray-500 dark:text-slate-400">1 day</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 py-1 hover:bg-gray-100 dark:hover:bg-slate-800/30 rounded">
                        <span className="text-red-600 dark:text-red-400">$65405.80</span>
                        <span className="text-gray-900 dark:text-white">0.0250</span>
                        <span className="text-gray-500 dark:text-slate-400">1 day</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 py-1 hover:bg-gray-100 dark:hover:bg-slate-800/30 rounded">
                        <span className="text-green-600 dark:text-green-400">$65425.00</span>
                        <span className="text-gray-900 dark:text-white">0.0900</span>
                        <span className="text-gray-500 dark:text-slate-400">1 day</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 py-1 hover:bg-gray-100 dark:hover:bg-slate-800/30 rounded">
                        <span className="text-red-600 dark:text-red-400">$65410.50</span>
                        <span className="text-gray-900 dark:text-white">0.0300</span>
                        <span className="text-gray-500 dark:text-slate-400">1 day</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Open Orders - Right below Recent Trades */}
            <div className="h-36 bg-white dark:bg-slate-900/95 border border-gray-200 dark:border-slate-700/30 rounded flex-shrink-0">
              <div className="h-full flex flex-col">
                <div className="p-2 border-b border-gray-200 dark:border-slate-700/30 flex-shrink-0">
                  <div className="flex space-x-4 text-xs">
                    <button className="text-amber-600 dark:text-yellow-400 border-b border-amber-600 dark:border-yellow-400 pb-1 font-medium">{t('Open Orders')} (2)</button>
                    <button className="text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white">{t('History')}</button>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <div className="p-2 text-xs text-gray-500 dark:text-slate-400 space-y-1">
                    <div className="grid grid-cols-6 gap-1 py-1 border-b border-gray-200 dark:border-slate-700/30 font-medium text-gray-700 dark:text-slate-300">
                      <span>{t('Pair')}</span>
                      <span>{t('Type')}</span>
                      <span>{t('Side')}</span>
                      <span>{t('Amount')}</span>
                      <span>{t('Price')}</span>
                      <span>{t('Action')}</span>
                    </div>
                    <div className="grid grid-cols-6 gap-1 py-1 hover:bg-gray-100 dark:hover:bg-slate-800/50 rounded items-center">
                      <span className="text-gray-900 dark:text-white text-xs">BTC/USDT</span>
                      <span>{t('limit')}</span>
                      <span className="text-green-600 dark:text-green-400">{t('Buy')}</span>
                      <span>0.001</span>
                      <span>$65,000</span>
                      <button className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 text-xs">{t('Cancel')}</button>
                    </div>
                    <div className="grid grid-cols-6 gap-1 py-1 hover:bg-gray-100 dark:hover:bg-slate-800/50 rounded items-center">
                      <span className="text-gray-900 dark:text-white text-xs">ETH/USDT</span>
                      <span>{t('limit')}</span>
                      <span className="text-red-600 dark:text-red-400">{t('Sell')}</span>
                      <span>0.1</span>
                      <span>$2,500</span>
                      <button className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 text-xs">{t('Cancel')}</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}