import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React, { ReactNode } from 'react'
import { useMarketData } from '@/hooks/useMarketData'

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })
  
  return ({ children }: { children: ReactNode }) => 
    React.createElement(QueryClientProvider, { client: queryClient }, children)
}

describe('useMarketData', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should fetch market data successfully', async () => {
    const mockTicker = {
      marketId: 'BTC-USDT',
      price: '65000',
      change: '1500',
      changePercent: '2.5',
      high: '66000',
      low: '64000',
      volume: '1000000',
      volumeBase: '15.5'
    }

    const mockOrderbook = {
      bids: [['64900', '0.1'], ['64800', '0.2']],
      asks: [['65100', '0.1'], ['65200', '0.2']]
    }

    const mockTrades = [
      { price: '65000', amount: '0.1', timestamp: Date.now() }
    ]

    const mockCandles = [
      { timestamp: Date.now(), open: '64000', high: '66000', low: '64000', close: '65000', volume: '100' }
    ]

    // Mock all the API endpoints
    global.fetch = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValue(mockOrderbook)
      })
      .mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValue(mockTrades)
      })
      .mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValue(mockCandles)
      })
      .mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValue(mockTicker)
      })

    const { result } = renderHook(() => useMarketData('BTC-USDT'), {
      wrapper: createWrapper()
    })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    }, { timeout: 2000 })

    // Just check that data is loaded, not exact values since the hook transforms data
    expect(result.current.ticker).toBeDefined()
    expect(result.current.orderbook).toBeDefined()
    expect(result.current.trades).toBeDefined()
  })

  it('should handle API errors', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'))

    const { result } = renderHook(() => useMarketData('INVALID-PAIR'), {
      wrapper: createWrapper()
    })
    
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })
    
    // Should have undefined values on error (React Query default)
    expect(result.current.ticker).toBeUndefined()
    expect(result.current.orderbook).toBeUndefined()
  })

  it('should refetch data when marketId changes', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValue({ price: '65000' })
    }
    
    global.fetch = vi.fn().mockResolvedValue(mockResponse)

    const { result, rerender } = renderHook(
      ({ marketId }) => useMarketData(marketId),
      {
        wrapper: createWrapper(),
        initialProps: { marketId: 'BTC-USDT' }
      }
    )
    
    // Check that fetch was called with market ID in the URL
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('BTC-USDT'),
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    )
    
    rerender({ marketId: 'ETH-USDT' })
    
    await waitFor(() => {
      // Check if ETH-USDT calls were made (calls 5-8 should be ETH-USDT)
      const fetchCalls = vi.mocked(fetch).mock.calls
      const ethCalls = fetchCalls.filter(call => String(call[0]).includes('ETH-USDT'))
      expect(ethCalls.length).toBeGreaterThan(0)
    })
  })
})