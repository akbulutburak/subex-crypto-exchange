'use client'

import { useQuery } from '@tanstack/react-query'
import { useApiBase } from './useApiBase'

interface OrderbookEntry {
  price: string
  amount: string
  total: string
}

interface OrderbookData {
  bids: OrderbookEntry[]
  asks: OrderbookEntry[]
  timestamp: number
}

interface Trade {
  id: string
  price: string
  amount: string
  side: 'buy' | 'sell'
  timestamp: number
}

interface CandleData {
  timestamp: number
  open: string
  high: string
  low: string
  close: string
  volume: string
}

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

// Optimized polling configuration to prevent excessive requests
const POLLING_INTERVAL = 60000 // 60 seconds
const STALE_TIME = 60000 // 60 seconds - same as polling interval to prevent extra fetches
const CACHE_TIME = 300000 // 5 minutes

export function useMarketData(marketId: string) {
  const apiBase = useApiBase()

  const orderbookQuery = useQuery({
    queryKey: ['orderbook', marketId],
    queryFn: async ({ signal }): Promise<OrderbookData | null> => {
      try {
        const response = await fetch(
          `${apiBase}/api/v1/markets/${marketId}/orderbook`,
          { signal }
        )
        
        if (!response.ok) throw new Error('Failed to fetch orderbook')
        const data = await response.json()
        
        // Transform JSON Server response to expected format
        if (Array.isArray(data) && data.length > 0) {
          const orderbook = data[0]
          return {
            bids: (orderbook.bids || []).map((bid: [string, string]) => ({
              price: bid[0] || '0',
              amount: bid[1] || '0',
              total: (parseFloat(bid[0] || '0') * parseFloat(bid[1] || '0')).toFixed(2)
            })),
            asks: (orderbook.asks || []).map((ask: [string, string]) => ({
              price: ask[0] || '0',
              amount: ask[1] || '0',
              total: (parseFloat(ask[0] || '0') * parseFloat(ask[1] || '0')).toFixed(2)
            })),
            timestamp: Date.now()
          }
        } else if (data.bids && data.asks) {
          // Direct object response
          return {
            bids: (data.bids || []).map((bid: [string, string]) => ({
              price: bid[0] || '0',
              amount: bid[1] || '0',
              total: (parseFloat(bid[0] || '0') * parseFloat(bid[1] || '0')).toFixed(2)
            })),
            asks: (data.asks || []).map((ask: [string, string]) => ({
              price: ask[0] || '0',
              amount: ask[1] || '0',
              total: (parseFloat(ask[0] || '0') * parseFloat(ask[1] || '0')).toFixed(2)
            })),
            timestamp: Date.now()
          }
        }
        return null
      } catch (error) {
        console.error('Orderbook fetch error:', error)
        if (error instanceof Error && error.name === 'AbortError') {
          return null
        }
        throw error
      }
    },
    refetchInterval: POLLING_INTERVAL,
    refetchOnWindowFocus: false,
    enabled: !!marketId,
    staleTime: STALE_TIME,
    cacheTime: CACHE_TIME,
  })

  const tradesQuery = useQuery({
    queryKey: ['trades', marketId],
    queryFn: async ({ signal }): Promise<Trade[]> => {
      try {
        const response = await fetch(
          `${apiBase}/api/v1/markets/${marketId}/trades?_limit=50`,
          { signal }
        )
        if (!response.ok) throw new Error('Failed to fetch trades')
        const data = await response.json()
        
        // Transform JSON Server response to expected format
        return data.map((trade: any) => ({
          id: trade.id?.toString() || Math.random().toString(),
          price: trade.price || '0',
          amount: trade.qty || trade.amount || '0',
          side: trade.isBuyerMaker ? 'sell' : 'buy',
          timestamp: new Date(trade.time || Date.now()).getTime()
        }))
      } catch (error) {
        console.error('Trades fetch error:', error)
        if (error instanceof Error && error.name === 'AbortError') {
          return []
        }
        throw error
      }
    },
    refetchInterval: POLLING_INTERVAL,
    refetchOnWindowFocus: false,
    enabled: !!marketId,
    staleTime: STALE_TIME,
    cacheTime: CACHE_TIME,
  })

  const candlesQuery = useQuery({
    queryKey: ['candles', marketId, '1m'],
    queryFn: async ({ signal }): Promise<CandleData[]> => {
      try {
        const response = await fetch(
          `${apiBase}/api/v1/markets/${marketId}/candles/1m`,
          { signal }
        )
        if (!response.ok) throw new Error('Failed to fetch candles')
        const data = await response.json()
        
        // Transform JSON Server response to expected format
        return data.map((candle: any) => ({
          timestamp: new Date(candle.openTime || Date.now()).getTime(),
          open: candle.open || '0',
          high: candle.high || '0',
          low: candle.low || '0',
          close: candle.close || '0',
          volume: candle.volume || '0'
        }))
      } catch (error) {
        console.error('Candles fetch error:', error)
        if (error instanceof Error && error.name === 'AbortError') {
          return []
        }
        throw error
      }
    },
    refetchInterval: POLLING_INTERVAL,
    refetchOnWindowFocus: false,
    enabled: !!marketId,
    staleTime: STALE_TIME,
    cacheTime: CACHE_TIME,
  })

  const tickerQuery = useQuery({
    queryKey: ['ticker', marketId],
    queryFn: async ({ signal }): Promise<Ticker | null> => {
      try {
        // Challenge requirement: Use individual market ticker endpoint
        const response = await fetch(`${apiBase}/api/v1/markets/${marketId}/ticker`, { signal })
        if (!response.ok) throw new Error('Failed to fetch ticker')
        const tickers = await response.json()
        
        // Handle array response - get first item
        if (Array.isArray(tickers) && tickers.length > 0) {
          const ticker = tickers[0]
          return {
            marketId: ticker.symbol || marketId,
            price: ticker.price || '0',
            change: ticker.change || '0',
            changePercent: ticker.changePercent || '0',
            high: ticker.high || '0',
            low: ticker.low || '0',
            volume: ticker.volume || '0',
            volumeBase: ticker.volumeBase || ticker.volume || '0'
          }
        } else if (tickers.symbol) {
          // Direct object response
          return {
            marketId: tickers.symbol || marketId,
            price: tickers.price || '0',
            change: tickers.change || '0',
            changePercent: tickers.changePercent || '0',
            high: tickers.high || '0',
            low: tickers.low || '0',
            volume: tickers.volume || '0',
            volumeBase: tickers.volumeBase || tickers.volume || '0'
          }
        }
        return null
      } catch (error) {
        console.error('Ticker fetch error:', error)
        if (error instanceof Error && error.name === 'AbortError') {
          return null
        }
        throw error
      }
    },
    refetchInterval: POLLING_INTERVAL,
    refetchOnWindowFocus: false,
    enabled: !!marketId,
    staleTime: STALE_TIME,
    cacheTime: CACHE_TIME,
  })

  return {
    orderbook: orderbookQuery.data,
    orderbookError: orderbookQuery.error as Error | null,
    orderbookLoading: orderbookQuery.isLoading,
    
    trades: tradesQuery.data || [],
    tradesError: tradesQuery.error as Error | null,
    tradesLoading: tradesQuery.isLoading,
    
    candles: candlesQuery.data || [],
    candlesError: candlesQuery.error as Error | null,
    candlesLoading: candlesQuery.isLoading,
    
    ticker: tickerQuery.data,
    tickerError: tickerQuery.error as Error | null,
    tickerLoading: tickerQuery.isLoading,
    
    // Overall loading state
    isLoading: orderbookQuery.isLoading || tradesQuery.isLoading || candlesQuery.isLoading || tickerQuery.isLoading,
    
    // Overall error state
    hasError: !!orderbookQuery.error || !!tradesQuery.error || !!candlesQuery.error || !!tickerQuery.error,
    
    // Refetch functions
    refetchAll: () => {
      orderbookQuery.refetch()
      tradesQuery.refetch()
      candlesQuery.refetch()
      tickerQuery.refetch()
    }
  }
}
