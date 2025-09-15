'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSession } from '@/hooks/useSession'
import { useApiBase } from '@/hooks/useApiBase'
import { useClipboard } from '@/hooks/useClipboard'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Eye, EyeOff, Copy, TrendingUp, TrendingDown, Plus, Minus, BarChart3 } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { getCryptoLogo } from '@/lib/constants/crypto-logos'
import { useTranslation } from '@/hooks/useTranslation' 

interface Balance {
  id: number
  userId: number
  asset: string
  total: string
  available: string
  locked: string
}

interface Asset {
  id: string
  name: string
  symbol: string
  decimals: number
  icon: string
  isActive: boolean
  color: string
  rank: number
}

interface Ticker {
  symbol: string
  price: string
  changePercent: string
}

// Mock current prices for calculations
const MOCK_PRICES: Record<string, number> = {
  BTC: 65420.50,
  ETH: 3485.75,
  USDT: 1.00,
  BNB: 578.20,
  XRP: 0.6245,
  ADA: 0.4685,
  DOGE: 0.08245,
  SOL: 145.85,
}

export default function PortfolioPage() {
  const [hideBalances, setHideBalances] = useState(false)
  const [hideSmallBalances, setHideSmallBalances] = useState(false)
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<'asset' | 'value' | 'total' | 'change'>('value')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const { data: session, isLoading: sessionLoading } = useSession()
  const { copy: copyToClipboard, copied } = useClipboard()
  const apiBase = useApiBase()
  const {t} = useTranslation()

  const user = session?.user
  const userId = session?.userId

  // Fetch user balances
  const balancesQuery = useQuery({
    queryKey: ['balances', userId],
    queryFn: async (): Promise<Balance[]> => {
      if (!userId) return []
      
      const response = await fetch(`${apiBase}/api/v1/users/${userId}/balances`)
      if (!response.ok) throw new Error('Failed to fetch balances')
      return response.json()
    },
    enabled: !!userId,
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Refresh every minute
  })

  // Fetch assets for metadata
  const assetsQuery = useQuery({
    queryKey: ['assets'],
    queryFn: async (): Promise<Asset[]> => {
      const response = await fetch(`${apiBase}/api/v1/assets`)
      if (!response.ok) throw new Error('Failed to fetch assets')
      return response.json()
    },
    staleTime: 5 * 60 * 1000, // 5 minutes - assets don't change often
  })

  // Fetch tickers for price data
  const tickersQuery = useQuery({
    queryKey: ['tickers'],
    queryFn: async (): Promise<Ticker[]> => {
      const response = await fetch(`${apiBase}/api/v1/tickers`)
      if (!response.ok) throw new Error('Failed to fetch tickers')
      return response.json()
    },
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Refresh every minute
  })

  const balances = balancesQuery.data || []
  const assets = assetsQuery.data || []
  const tickers = tickersQuery.data || []
  const isLoading = balancesQuery.isLoading || assetsQuery.isLoading || tickersQuery.isLoading

  const getAssetInfo = (symbol: string) => {
    return assets.find(asset => asset.symbol === symbol)
  }

  const getTickerInfo = (symbol: string) => {
    // For market pairs, find the ticker by looking for symbol-USDT pattern
    return tickers.find(ticker => ticker.symbol === `${symbol}-USDT`)
  }

  const getAssetPrice = (symbol: string) => {
    const ticker = getTickerInfo(symbol)
    if (ticker) return parseFloat(ticker.price)
    if (symbol === 'USDT') return 1
    return MOCK_PRICES[symbol] || 0
  }

  // Helper function for smart decimal formatting
  const formatAmount = (amount: number, decimals: number) => {
    if (amount === 0) return '0'
    if (amount >= 1) {
      return amount.toLocaleString('en-US', { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: Math.min(decimals, 6) 
      })
    }
    if (amount >= 0.01) {
      return amount.toFixed(Math.min(decimals, 6))
    }
    return amount.toFixed(decimals)
  }

  const formatUSDValue = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(2)}M`
    }
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(2)}K`
    }
    return `$${value.toFixed(2)}`
  }

  // Calculate portfolio metrics
  const portfolioData = balances.map(balance => {
    const asset = getAssetInfo(balance.asset) || { 
      symbol: balance.asset, 
      name: balance.asset, 
      icon: '🪙', 
      color: '#8B5CF6', 
      decimals: 8 
    }
    const price = getAssetPrice(balance.asset)
    const totalValue = parseFloat(balance.total) * price
    const availableValue = parseFloat(balance.available) * price
    const lockedValue = parseFloat(balance.locked) * price

    return {
      ...balance,
      asset,
      price,
      totalValue,
      availableValue,
      lockedValue,
      logo: getCryptoLogo(balance.asset)
    }
  })

  const totalPortfolioValue = portfolioData.reduce((sum, item) => sum + item.totalValue, 0)
  const totalAvailableValue = portfolioData.reduce((sum, item) => sum + item.availableValue, 0)
  const totalLockedValue = portfolioData.reduce((sum, item) => sum + item.lockedValue, 0)

  // Filter balances based on hide small balances setting
  const baseFilteredData = hideSmallBalances 
    ? portfolioData.filter(item => item.totalValue >= 1)
    : portfolioData

  // Sorting function
  const handleSort = (field: 'asset' | 'value' | 'total' | 'change') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortOrder('desc')
    }
  }

  // Apply sorting to filtered data
  const filteredPortfolioData = [...baseFilteredData].sort((a, b) => {
    let comparison = 0
    
    switch (sortBy) {
      case 'asset':
        comparison = a.asset.symbol.localeCompare(b.asset.symbol)
        break
      case 'value':
        comparison = a.totalValue - b.totalValue
        break
      case 'total':
        comparison = parseFloat(a.total) - parseFloat(b.total)
        break
      case 'change':
        const aChange = parseFloat(getTickerInfo(a.asset.symbol)?.changePercent || '0')
        const bChange = parseFloat(getTickerInfo(b.asset.symbol)?.changePercent || '0')
        comparison = aChange - bChange
        break
      default:
        comparison = 0
    }
    
    return sortOrder === 'asc' ? comparison : -comparison
  })

  // Pie chart data with better colors and formatting
  const pieChartColors = ['#F59E0B', '#8B5CF6', '#10B981', '#EF4444', '#3B82F6', '#F97316', '#84CC16', '#EC4899']
  
  const pieChartData = filteredPortfolioData
    .filter(item => item.totalValue > 0.01) // Filter out dust
    .map((item, index) => ({
      name: item.asset.symbol,
      value: item.totalValue,
      color: pieChartColors[index % pieChartColors.length],
      percentage: (item.totalValue / totalPortfolioValue * 100).toFixed(1),
      amount: parseFloat(item.total),
      decimals: item.asset.decimals
    }))

  // Portfolio change calculation (mock)
  const portfolioChange = 2.34 // +2.34%
  const portfolioChangeValue = 1124.56 // +$1124.56

  // Helper function to generate market ID for trading pairs
  const getMarketId = (baseAsset: string): string => {
    // Ensure asset symbol is uppercase for consistency
    const asset = baseAsset.toUpperCase()
    
    // Most assets pair with USDT, except USDT itself pairs with BTC
    if (asset === 'USDT') {
      return 'USDT-BTC'
    }
    return `${asset}-USDT`
  }

  // Helper function to generate trade URL with type safety
  const getTradeUrl = (asset: string): string => {
    if (!asset || typeof asset !== 'string') {
      console.warn('Invalid asset provided to getTradeUrl:', asset)
      return '/app/markets' // Fallback to markets page
    }
    
    const marketId = getMarketId(asset)
    return `/app/markets/${marketId}`
  }

  if (sessionLoading || balancesQuery.isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-900 text-gray-900 dark:text-white transition-colors duration-200">
        <div className="bg-gray-50/50 dark:bg-slate-800/50 backdrop-blur-sm border-b border-gray-200/50 dark:border-slate-700/50">
          <div className="container mx-auto px-6 py-4">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-300 dark:bg-slate-700 rounded w-48 mb-2"></div>
              <div className="h-4 bg-gray-300 dark:bg-slate-700 rounded w-64"></div>
            </div>
          </div>
        </div>
        
        <div className="container mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-white dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-xl p-6 animate-pulse">
                <div className="h-6 bg-gray-300 dark:bg-slate-700 rounded w-3/4 mb-4"></div>
                <div className="h-8 bg-gray-300 dark:bg-slate-700 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-300 dark:bg-slate-700 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!userId) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-900 text-gray-900 dark:text-white flex items-center justify-center transition-colors duration-200">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-500 dark:text-red-400 mb-4">{t('Access Denied')}</h1>
          <p className="text-gray-600 dark:text-slate-400 mb-6">{t('Please login to view your portfolio')}</p>
          <Link href="/auth">
            <Button className="bg-purple-600 hover:bg-purple-700">{t('Login')}</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-gray-900 dark:text-white transition-colors duration-200">
      {/* Header */}
      <div className="bg-gray-50/50 dark:bg-slate-800/50 backdrop-blur-sm border-b border-gray-200/50 dark:border-slate-700/50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/app/markets">
                <Button variant="ghost" size="sm" className="text-gray-500 dark:text-slate-400 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/20">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  {t('Back to Markets')}
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">{t('Portfolio')}</h1>
                <p className="text-gray-500 dark:text-slate-400">{t('Welcome')}, {user?.name || t('User')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="container mx-auto px-6 py-8">
          <motion.div
            className="flex items-center justify-center min-h-[400px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="text-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
              <div className="text-gray-500 dark:text-slate-400">{t('Loading your portfolio...')}</div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Main Content */}
      {!isLoading && (
        <div className="container mx-auto px-6 py-8">
          <div className="space-y-8">
            {/* Portfolio Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Portfolio Allocation Chart - Top Left */}
              <div className="md:col-span-1 lg:col-span-2 order-1">
            <motion.div
              className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 p-4 sm:p-6 h-full"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg sm:text-xl font-semibold">{t('Portfolio Allocation')}</h2>
                <BarChart3 className="w-5 h-5 text-gray-500 dark:text-slate-400" />
              </div>

              {/* Pie Chart */}
              <div className="h-48 sm:h-56 md:h-64 lg:h-72 mb-4 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <defs>
                      <filter id="glow">
                        <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                        <feMerge> 
                          <feMergeNode in="coloredBlur"/>
                          <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                      </filter>
                    </defs>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius="40%"
                      outerRadius={hoveredSlice ? "75%" : "70%"}
                      paddingAngle={2}
                      dataKey="value"
                      onMouseEnter={(data) => setHoveredSlice(data.name)}
                      onMouseLeave={() => setHoveredSlice(null)}
                      animationBegin={0}
                      animationDuration={800}
                      animationEasing="ease-out"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.color}
                          stroke={hoveredSlice === entry.name ? entry.color : 'transparent'}
                          strokeWidth={hoveredSlice === entry.name ? 2 : 0}
                          filter={hoveredSlice === entry.name ? 'url(#glow)' : 'none'}
                          style={{
                            filter: hoveredSlice === entry.name ? `drop-shadow(0 0 8px ${entry.color}40)` : 'none',
                            transition: 'all 0.3s ease-in-out',
                            cursor: 'pointer'
                          }}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload[0]) {
                          const data = payload[0].payload
                          return (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border border-gray-300 dark:border-slate-600 rounded-lg p-3 shadow-xl text-xs"
                            >
                              <div className="flex items-center space-x-2 mb-2">
                                <div 
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: data.color }}
                                />
                                <span className="font-semibold text-gray-900 dark:text-white text-sm">{data.name}</span>
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between text-gray-700 dark:text-slate-300">
                                  <span>{t('Amount')}:</span>
                                  <span className="font-mono">{formatAmount(data.amount, data.decimals)} {data.name}</span>
                                </div>
                                <div className="flex justify-between text-gray-700 dark:text-slate-300">
                                  <span>{t('Value')}:</span>
                                  <span className="font-mono text-green-600 dark:text-green-400">{formatUSDValue(data.value)}</span>
                                </div>
                                <div className="flex justify-between text-gray-700 dark:text-slate-300">
                                  <span>{t('Share')}:</span>
                                  <span className="font-bold text-purple-600 dark:text-purple-400">{data.percentage}%</span>
                                </div>
                              </div>
                            </motion.div>
                          )
                        }
                        return null
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                
                {/* Center Value Display */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="text-center">
                    <div className="text-sm sm:text-base lg:text-lg font-bold text-gray-900 dark:text-white leading-tight">
                      {hideBalances ? '••••••' : formatUSDValue(totalPortfolioValue)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-slate-400">{t('Total Value')}</div>
                  </div>
                </div>
              </div>

              {/* Compact Legend */}
              <div className="space-y-2">
                <AnimatePresence>
                  {pieChartData.slice(0, 3).map((item, index) => (
                    <motion.div
                      key={index}
                      className={`flex items-center justify-between text-xs transition-all duration-200 cursor-pointer ${
                        hoveredSlice === item.name ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-slate-300'
                      }`}
                      onMouseEnter={() => setHoveredSlice(item.name)}
                      onMouseLeave={() => setHoveredSlice(null)}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className="flex items-center space-x-2 min-w-0 flex-1">
                        <div 
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-medium truncate">{item.name}</span>
                      </div>
                      <div className="flex items-center space-x-2 flex-shrink-0">
                        <span className="font-bold">{item.percentage}%</span>
                        {!hideBalances && (
                          <span className="text-gray-500 dark:text-slate-400">{formatUSDValue(item.value)}</span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>

          {/* Total Portfolio Value - Top Right */}
          <div className="md:col-span-1 lg:col-span-2 order-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 h-full">
              <motion.div
                className="sm:col-span-2 bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 p-4 sm:p-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-700 dark:text-slate-300">{t('Total Portfolio Value')}</h2>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard('0x742d35Cc6A4Ac1e3')}
                      className="text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setHideBalances(!hideBalances)}
                      className="text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
                    >
                      {hideBalances ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                
                <div className="mb-4">
                  <div className="text-2xl sm:text-3xl font-bold">
                    {hideBalances ? '••••••••' : `$${totalPortfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                  </div>
                  <div className={`flex items-center mt-2 text-sm ${portfolioChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {portfolioChange >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                    <span>{portfolioChange >= 0 ? '+' : ''}{portfolioChange}%</span>
                    <span className="ml-2">
                      {portfolioChange >= 0 ? '+' : ''}${portfolioChangeValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Total Assets & 24h Change */}
              <div className="grid grid-cols-2 sm:grid-cols-1 gap-4">
                <motion.div
                  className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 p-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <h3 className="text-sm font-medium text-gray-500 dark:text-slate-400 mb-2">{t('Total Assets')}</h3>
                  <div className="text-xl sm:text-2xl font-bold">{balances.length}</div>
                  <div className="text-xs sm:text-sm text-green-600 dark:text-green-400 mt-1">
                    {balances.filter(b => parseFloat(b.total) > 0).length} {t('with balance')}
                  </div>
                </motion.div>

                <motion.div
                  className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 p-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <h3 className="text-sm font-medium text-gray-500 dark:text-slate-400 mb-2">{t('24h Change')}</h3>
                  <div className={`text-xl sm:text-2xl font-bold ${portfolioChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {portfolioChange >= 0 ? '+' : ''}{portfolioChange}%
                  </div>
                  <div className="text-xs sm:text-sm text-gray-500 dark:text-slate-400 mt-1">
                    {hideBalances ? '••••••' : `+$${portfolioChangeValue.toFixed(2)}`}
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
            </div>

            {/* Asset Balances Table */}
        <div className="w-full">
          <motion.div
            className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="p-6 border-b border-gray-200 dark:border-slate-700/50">
              <h2 className="text-xl font-semibold">{t('Asset Balances')}</h2>
              <div className="flex items-center space-x-4 mt-2">
                <label className="flex items-center space-x-2 text-sm text-gray-500 dark:text-slate-400 cursor-pointer">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={hideSmallBalances}
                      onChange={(e) => setHideSmallBalances(e.target.checked)}
                      className="sr-only"
                    />
                    <div className={`w-4 h-4 rounded border-2 transition-all duration-200 ${
                      hideSmallBalances 
                        ? 'bg-purple-600 border-purple-600' 
                        : 'border-slate-500 hover:border-slate-400'
                    }`}>
                      {hideSmallBalances && (
                        <svg className="w-3 h-3 text-white absolute top-0.5 left-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <span>{t('Hide small balances')} (&lt; $1)</span>
                </label>
              </div>
            </div>

            <div className="p-6">
              {/* Desktop Table Header */}
              <div className="hidden lg:grid grid-cols-6 gap-4 text-sm font-medium text-gray-500 dark:text-slate-400 pb-4 border-b border-gray-200/30 dark:border-slate-700/30">
                <button 
                  onClick={() => handleSort('asset')}
                  className="text-left hover:text-purple-600 dark:hover:text-purple-400 transition-colors flex items-center gap-1"
                >
                  {t('Asset')}
                  {sortBy === 'asset' && (
                    <span className="text-purple-600 dark:text-purple-400">
                      {sortOrder === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </button>
                <button 
                  onClick={() => handleSort('total')}
                  className="text-right hover:text-purple-600 dark:hover:text-purple-400 transition-colors flex items-center justify-end gap-1"
                >
                  {t('Total')}
                  {sortBy === 'total' && (
                    <span className="text-purple-600 dark:text-purple-400">
                      {sortOrder === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </button>
                <div className="text-right">{t('Available')}</div>
                <div className="text-right">{t('In Orders')}</div>
                <button 
                  onClick={() => handleSort('value')}
                  className="text-right hover:text-purple-600 dark:hover:text-purple-400 transition-colors flex items-center justify-end gap-1"
                >
                  {t('USD Value')}
                  {sortBy === 'value' && (
                    <span className="text-purple-600 dark:text-purple-400">
                      {sortOrder === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </button>
                <div className="text-center">{t('Actions')}</div>
              </div>

              {/* Asset Rows */}
              <div className="space-y-4 mt-4">
                {filteredPortfolioData.map((item) => (
                  <motion.div
                    key={item.asset.symbol}
                    className="lg:grid lg:grid-cols-6 gap-4 items-start lg:items-center py-4 hover:bg-gray-100 dark:hover:bg-slate-700/20 rounded-lg px-2 -mx-2 space-y-3 lg:space-y-0 border-b border-gray-200/20 dark:border-slate-700/20 lg:border-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                  >
                    {/* Asset Info */}
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 lg:w-8 lg:h-8 rounded-full bg-gray-200 dark:bg-slate-700 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {item.logo.startsWith('http') ? (
                          <img
                            src={item.logo}
                            alt={item.asset.symbol}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none'
                              const nextSibling = e.currentTarget.nextElementSibling as HTMLElement
                              if (nextSibling) nextSibling.style.display = 'block'
                            }}
                          />
                        ) : (
                          <span className="text-lg">{item.logo}</span>
                        )}
                        <span className="text-lg hidden">{item.asset.icon}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-lg lg:text-base">{item.asset.symbol}</div>
                        <div className="text-sm text-gray-500 dark:text-slate-400">{item.asset.name}</div>
                      </div>
                      {/* Mobile USD Value */}
                      <div className="lg:hidden text-right">
                        <div className="font-medium text-lg">
                          {hideBalances ? '••••••' : formatUSDValue(item.totalValue)}
                        </div>
                        {!hideBalances && (
                          <div className="text-sm text-gray-500 dark:text-slate-400">
                            ${formatAmount(item.price, 6)}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Mobile Details Grid */}
                    <div className="lg:hidden grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <div className="text-gray-500 dark:text-slate-400 mb-1">{t('Total')}</div>
                        <div className="font-mono text-sm">
                          {hideBalances ? '••••••' : formatAmount(parseFloat(item.total), item.asset.decimals)}
                        </div>
                        {!hideBalances && (
                          <div className={`text-xs mt-1 ${
                            parseFloat(getTickerInfo(item.asset.symbol)?.changePercent || '0') >= 0 
                              ? 'text-green-600 dark:text-green-400' 
                              : 'text-red-600 dark:text-red-400'
                          }`}>
                            {parseFloat(getTickerInfo(item.asset.symbol)?.changePercent || '0') >= 0 ? '+' : ''}{(parseFloat(getTickerInfo(item.asset.symbol)?.changePercent || '0')).toFixed(2)}%
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="text-gray-500 dark:text-slate-400 mb-1">{t('Available')}</div>
                        <div className="font-mono text-sm">
                          {hideBalances ? '••••••' : formatAmount(parseFloat(item.available), item.asset.decimals)}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-500 dark:text-slate-400 mb-1">{t('In Orders')}</div>
                        <div className="font-mono text-sm">
                          {hideBalances ? '••••••' : formatAmount(parseFloat(item.locked), item.asset.decimals)}
                        </div>
                      </div>
                    </div>

                    {/* Desktop columns - hidden on mobile */}
                    <div className="hidden lg:block text-right">
                      <div className="font-mono text-sm">
                        {hideBalances ? '••••••' : formatAmount(parseFloat(item.total), item.asset.decimals)}
                      </div>
                      {!hideBalances && (
                        <div className={`text-xs ${
                          parseFloat(getTickerInfo(item.asset.symbol)?.changePercent || '0') >= 0 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-red-600 dark:text-red-400'
                        }`}>
                          {parseFloat(getTickerInfo(item.asset.symbol)?.changePercent || '0') >= 0 ? '+' : ''}{(parseFloat(getTickerInfo(item.asset.symbol)?.changePercent || '0')).toFixed(2)}%
                        </div>
                      )}
                    </div>

                    <div className="hidden lg:block text-right">
                      <div className="font-mono text-sm">
                        {hideBalances ? '••••••' : formatAmount(parseFloat(item.available), item.asset.decimals)}
                      </div>
                    </div>

                    <div className="hidden lg:block text-right">
                      <div className="font-mono text-sm">
                        {hideBalances ? '••••••' : formatAmount(parseFloat(item.locked), item.asset.decimals)}
                      </div>
                    </div>

                    <div className="hidden lg:block text-right">
                      <div className="font-medium">
                        {hideBalances ? '••••••' : formatUSDValue(item.totalValue)}
                      </div>
                      {!hideBalances && (
                        <div className="text-xs text-gray-500 dark:text-slate-400">
                          ${formatAmount(item.price, 6)}
                        </div>
                      )}
                    </div>

                    {/* Actions - Desktop Compact Layout */}
                    <div className="hidden lg:flex flex-col justify-center space-y-1">
                      <Link href="/app/transfers?type=deposit" className="w-full">
                        <Button size="sm" variant="ghost" className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-400/10 text-xs px-3 py-1 w-full">
                          <Plus className="w-3 h-3 mr-1" />
                          {t('Deposit')}
                        </Button>
                      </Link>
                      <Link href="/app/transfers?type=withdraw" className="w-full">
                        <Button size="sm" variant="ghost" className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-400/10 text-xs px-3 py-1 w-full">
                          <Minus className="w-3 h-3 mr-1" />
                          {t('Withdraw')}
                        </Button>
                      </Link>
                      <Link 
                        href={getTradeUrl(item.asset.symbol)} 
                        className="w-full"
                        title={`Trade ${item.asset.symbol}/${item.asset.symbol === 'USDT' ? 'BTC' : 'USDT'}`}
                      >
                        <Button size="sm" variant="ghost" className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-400/10 text-xs px-3 py-1 w-full">
                          <BarChart3 className="w-3 h-3 mr-1" />
                          {t('Trade')}
                        </Button>
                      </Link>
                    </div>

                    {/* Mobile Actions - Enhanced Layout */}
                    <div className="lg:hidden space-y-2">
                      <div className="flex justify-center space-x-2">
                        <Link href="/app/transfers?type=deposit" className="flex-1">
                          <Button size="sm" variant="ghost" className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-400/10 text-xs w-full">
                            <Plus className="w-3 h-3 mr-1" />
                            {t('Deposit')}
                          </Button>
                        </Link>
                        <Link href="/app/transfers?type=withdraw" className="flex-1">
                          <Button size="sm" variant="ghost" className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-400/10 text-xs w-full">
                            <Minus className="w-3 h-3 mr-1" />
                            {t('Withdraw')}
                          </Button>
                        </Link>
                        <Link 
                          href={getTradeUrl(item.asset.symbol)} 
                          className="flex-1"
                          title={`Trade ${item.asset.symbol}/${item.asset.symbol === 'USDT' ? 'BTC' : 'USDT'}`}
                        >
                          <Button size="sm" variant="ghost" className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-400/10 text-xs w-full">
                            <BarChart3 className="w-3 h-3 mr-1" />
                            {t('Trade')}
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Empty State */}
              {filteredPortfolioData.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500 dark:text-slate-400 text-lg">{t('No assets to display')}</p>
                  <p className="text-gray-400 dark:text-slate-500 text-sm mt-2">
                    {hideSmallBalances ? t('Try unchecking "Hide small balances"') : t('Your portfolio is empty')}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Portfolio Summary Stats */}
        <motion.div
          className="mt-8 bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3 className="text-lg font-semibold mb-4">{t('Portfolio Summary')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="text-center sm:text-left">
              <div className="text-sm text-gray-500 dark:text-slate-400 mb-1">{t('Available Balance')}</div>
              <div className="text-xl font-bold text-green-600 dark:text-green-400">
                {hideBalances ? '••••••' : formatUSDValue(totalAvailableValue)}
              </div>
            </div>
            <div className="text-center sm:text-left">
              <div className="text-sm text-gray-500 dark:text-slate-400 mb-1">{t('In Orders')}</div>
              <div className="text-xl font-bold text-orange-600 dark:text-orange-400">
                {hideBalances ? '••••••' : formatUSDValue(totalLockedValue)}
              </div>
            </div>
            <div className="text-center sm:text-left">
              <div className="text-sm text-gray-500 dark:text-slate-400 mb-1">{t('Total Assets')}</div>
              <div className="text-xl font-bold text-purple-600 dark:text-purple-400">
                {balances.filter(b => parseFloat(b.total) > 0).length}
              </div>
            </div>
          </div>
        </motion.div>
          </div>
        </div>
      )}
    </div>
  )
}