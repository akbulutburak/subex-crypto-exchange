import { useQuery } from '@tanstack/react-query'
import { useApiBase } from './useApiBase'

interface Market {
  id: string
  baseAsset: string
  quoteAsset: string
  status: string
  minPrice: string
  maxPrice: string
  tickSize: string
  minQty: string
  maxQty: string
  stepSize: string
  minNotional: string
}

interface Ticker {
  id: number
  symbol: string
  price: string
  change: string
  changePercent: string
  high: string
  low: string
  volume: string
  quoteVolume: string
  openTime: string
  closeTime: string
}

interface MarketsData {
  markets: Market[]
  tickers: Record<string, Ticker>
}

export function useMarkets() {
  const apiBase = useApiBase()
  
  return useQuery({
    queryKey: ['markets'],
    queryFn: async (): Promise<MarketsData> => {
      // Challenge requirement: Fetch markets and tickers with deduplication
      const [marketsResponse, tickersResponse] = await Promise.all([
        fetch(`${apiBase}/api/v1/markets`),
        fetch(`${apiBase}/api/v1/tickers`)
      ])
      
      if (!marketsResponse.ok || !tickersResponse.ok) {
        throw new Error('Failed to fetch market data')
      }
      
      const markets = await marketsResponse.json()
      const tickers = await tickersResponse.json()
      
      // Create ticker lookup map to avoid duplicate requests
      const tickerMap: Record<string, Ticker> = {}
      tickers.forEach((ticker: Ticker) => {
        tickerMap[ticker.symbol] = ticker
      })
      
      return {
        markets,
        tickers: tickerMap
      }
    },
    staleTime: 1000 * 60 * 2, // 2 minutes - Challenge requirement: tek seferlik fetch + global cache
    refetchOnWindowFocus: false,
    retry: 2,
  })
}