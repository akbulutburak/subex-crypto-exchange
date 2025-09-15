'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Link } from '@/navigation'
import { useTranslation } from '@/hooks/useTranslation'
import { CryptoCarousel } from '@/components/crypto-carousel'
import { TrendingUp, TrendingDown, BarChart3, DollarSign, Users, Grid, List, Search, ArrowUpDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMarkets } from '@/hooks/useMarkets'
import { getCryptoLogo, hasCryptoLogo } from '@/lib/constants/crypto-logos'

interface MarketStats {
  totalMarkets: number
  totalVolume: string
  topGainer: string
  topGainerPercent: string
}

type SortField = 'price' | 'change24h' | 'volume' | 'marketCap'
type SortDirection = 'asc' | 'desc'
type ViewMode = 'grid' | 'list'

export default function MarketsPage() {
  const { t } = useTranslation()
  const [mounted, setMounted] = useState(false)
  
  // Challenge requirement: Grid/List toggle, sort, filter
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [searchTerm, setSearchTerm] = useState('')
  const [sortField, setSortField] = useState<SortField>('marketCap')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  
  // Challenge requirement: Use useMarkets hook for deduplicated data
  const { data: marketsData, isLoading, error } = useMarkets()
  
  useEffect(() => {
    setMounted(true)
  }, [])

  // Calculate stats from markets data
  const stats: MarketStats | null = useMemo(() => {
    if (!marketsData) return null
    
    const { markets, tickers } = marketsData
    const tickerValues = Object.values(tickers)
    
    if (tickerValues.length === 0) return null
    
    const totalVolume = tickerValues.reduce((sum, ticker) => 
      sum + parseFloat(ticker.quoteVolume), 0
    )
    
    const topGainer = tickerValues.reduce((max, ticker) => 
      parseFloat(ticker.changePercent) > parseFloat(max.changePercent) ? ticker : max
    , tickerValues[0])
    
    return {
      totalMarkets: markets.length,
      totalVolume: (totalVolume / 1000000).toFixed(1) + 'M',
      topGainer: topGainer.symbol,
      topGainerPercent: topGainer.changePercent
    }
  }, [marketsData])

  // Challenge requirement: Filter and sort markets
  const filteredAndSortedMarkets = useMemo(() => {
    if (!marketsData) return []
    
    const { markets, tickers } = marketsData
    
    // Filter by search term
    const filtered = markets.filter(market => {
      const searchLower = searchTerm.toLowerCase()
      return market.baseAsset.toLowerCase().includes(searchLower) ||
             market.quoteAsset.toLowerCase().includes(searchLower) ||
             market.id.toLowerCase().includes(searchLower)
    })
    
    // Sort markets
    return filtered.sort((a, b) => {
      const tickerA = tickers[a.id]
      const tickerB = tickers[b.id]
      
      if (!tickerA || !tickerB) return 0
      
      let valueA: number, valueB: number
      
      switch (sortField) {
        case 'price':
          valueA = parseFloat(tickerA.price)
          valueB = parseFloat(tickerB.price)
          break
        case 'change24h':
          valueA = parseFloat(tickerA.changePercent)
          valueB = parseFloat(tickerB.changePercent)
          break
        case 'volume':
          valueA = parseFloat(tickerA.quoteVolume)
          valueB = parseFloat(tickerB.quoteVolume)
          break
        default: // marketCap
          valueA = parseFloat(tickerA.price) * parseFloat(tickerA.volume)
          valueB = parseFloat(tickerB.price) * parseFloat(tickerB.volume)
      }
      
      const multiplier = sortDirection === 'asc' ? 1 : -1
      return (valueA - valueB) * multiplier
    })
  }, [marketsData, searchTerm, sortField, sortDirection])

  const handleSort = useCallback((field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
  }, [sortField, sortDirection])

  const getTickerForMarket = useCallback((marketId: string) => {
    return marketsData?.tickers[marketId]
  }, [marketsData])

  if (!mounted) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-900 text-gray-900 dark:text-white transition-colors duration-200">
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 dark:bg-slate-800 mb-8"></div>
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-200 dark:bg-slate-800 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-gray-900 dark:text-white transition-colors duration-200">
    
      {/* Crypto Carousel */}
      <CryptoCarousel />

      {/* Stats Cards */}
      <div className="container mx-auto px-6 py-8">
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <motion.div 
              className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-6 transition-colors duration-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 dark:text-blue-400 text-sm font-medium">{t('Total Markets')}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalMarkets}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-blue-500 dark:text-blue-400" />
              </div>
            </motion.div>

            <motion.div 
              className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-6 transition-colors duration-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-600 dark:text-purple-400 text-sm font-medium">{t('24h Volume')}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">${stats.totalVolume}</p>
                </div>
                <DollarSign className="w-8 h-8 text-purple-500 dark:text-purple-400" />
              </div>
            </motion.div>

            <motion.div 
              className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-6 transition-colors duration-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 dark:text-green-400 text-sm font-medium">{t('Top Gainer')}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">+{stats.topGainerPercent}%</p>
                  <p className="text-green-600 dark:text-green-400 text-xs">{stats.topGainer}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-500 dark:text-green-400" />
              </div>
            </motion.div>

            <motion.div 
              className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-6 transition-colors duration-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-600 dark:text-orange-400 text-sm font-medium">{t('Active Users')}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">25.4K</p>
                </div>
                <Users className="w-8 h-8 text-orange-500 dark:text-orange-400" />
              </div>
            </motion.div>
          </div>
        )}

        {/* Markets Section */}
        <div className="space-y-6">
          {/* Markets Header with Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">{t('All Markets')}</h2>
              <p className="text-gray-600 dark:text-slate-400 mt-1">
                {t('Showing markets')} {filteredAndSortedMarkets.length}
              </p>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder={t('Search markets...')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent w-64 transition-colors duration-200"
                />
              </div>

              {/* Sort Controls */}
              <div className="flex items-center space-x-2">
                <span className="text-gray-500 dark:text-slate-400 text-sm whitespace-nowrap">{t('Sort by:')}</span>
                <button
                  onClick={() => handleSort('price')}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                    sortField === 'price' 
                      ? 'bg-purple-600 text-white' 
                      : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{t('Price')}</span>
                  {sortField === 'price' && (
                    <ArrowUpDown className={`w-3 h-3 ${sortDirection === 'desc' ? 'rotate-180' : ''}`} />
                  )}
                </button>
                <button
                  onClick={() => handleSort('change24h')}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                    sortField === 'change24h' 
                      ? 'bg-purple-600 text-white' 
                      : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{t('24h Change')}</span>
                  {sortField === 'change24h' && (
                    <ArrowUpDown className={`w-3 h-3 ${sortDirection === 'desc' ? 'rotate-180' : ''}`} />
                  )}
                </button>
                <button
                  onClick={() => handleSort('volume')}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                    sortField === 'volume' 
                      ? 'bg-purple-600 text-white' 
                      : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{t('Volume')}</span>
                  {sortField === 'volume' && (
                    <ArrowUpDown className={`w-3 h-3 ${sortDirection === 'desc' ? 'rotate-180' : ''}`} />
                  )}
                </button>
              </div>

              {/* View Toggle */}
              <div className="flex items-center bg-gray-100 dark:bg-slate-800 rounded-lg p-1 transition-colors duration-200">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`flex items-center px-3 py-2 rounded-md transition-colors ${
                    viewMode === 'grid' 
                      ? 'bg-purple-600 text-white' 
                      : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <Grid className="w-4 h-4 mr-2" />
                  {t('Grid')}
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`flex items-center px-3 py-2 rounded-md transition-colors ${
                    viewMode === 'list' 
                      ? 'bg-purple-600 text-white' 
                      : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <List className="w-4 h-4 mr-2" />
                  {t('List')}
                </button>
              </div>
            </div>
          </div>
          
          {/* Markets Content */}
          {isLoading ? (
            <div className="grid gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 dark:bg-slate-800 rounded-lg animate-pulse"></div>
              ))}
            </div>
          ) : (
            <>
              {viewMode === 'grid' ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key="grid"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {filteredAndSortedMarkets.map((market, index) => {
                      const ticker = getTickerForMarket(market.id)
                      const isPositive = ticker ? parseFloat(ticker.changePercent) >= 0 : false
                      
                      return (
                        <motion.div
                          key={market.id}
                          className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-slate-700/50 hover:border-gray-300 dark:hover:border-slate-600 transition-all duration-300"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: Math.min(index * 0.05, 0.5) }}
                          layout
                        >
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm overflow-hidden ${
                              hasCryptoLogo(market.baseAsset) 
                                ? 'bg-gray-300 dark:bg-slate-700' 
                                : 'bg-gradient-to-br from-purple-500 to-blue-500'
                            }`}>
                              {hasCryptoLogo(market.baseAsset) ? (
                                <img
                                  src={getCryptoLogo(market.baseAsset)}
                                  alt={market.baseAsset}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    console.log(`Image load error for ${market.baseAsset}:`, e)
                                    e.currentTarget.style.display = 'none'
                                    const nextSibling = e.currentTarget.nextElementSibling as HTMLElement
                                    if (nextSibling) nextSibling.style.display = 'block'
                                  }}
                                />
                              ) : (
                                <span>{market.baseAsset.slice(0, 2)}</span>
                              )}
                              <span className="hidden">{market.baseAsset.slice(0, 2)}</span>
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900 dark:text-white">{market.baseAsset}/{market.quoteAsset}</h3>
                              <p className="text-gray-500 dark:text-slate-400 text-xs">{market.status}</p>
                            </div>
                          </div>
                          {ticker && (
                            <div className={`text-right ${isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                              <div className="flex items-center">
                                {isPositive ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                                {isPositive ? '+' : ''}{ticker.changePercent}%
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {ticker && (
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-gray-500 dark:text-slate-400 text-sm">{t('Price')}</span>
                              <span className="text-gray-900 dark:text-white font-medium">${parseFloat(ticker.price).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-500 dark:text-slate-400 text-sm">{t('24h Volume')}</span>
                              <span className="text-gray-900 dark:text-white">${(parseFloat(ticker.quoteVolume) / 1000000).toFixed(1)}M</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-500 dark:text-slate-400 text-sm">{t('24h High')}</span>
                              <span className="text-gray-900 dark:text-white">${parseFloat(ticker.high).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-500 dark:text-slate-400 text-sm">{t('24h Low')}</span>
                              <span className="text-gray-900 dark:text-white">${parseFloat(ticker.low).toLocaleString()}</span>
                            </div>
                            <Link href={{ pathname: '/app/markets/[marketId]', params: { marketId: market.id } }}>
                              <Button className="w-full mt-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                                {t('Trade')}
                              </Button>
                            </Link>
                          </div>
                        )}
                      </motion.div>
                    )
                  })}
                  </motion.div>
                </AnimatePresence>
              ) : (
                <div className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-100 dark:bg-slate-800">
                        <tr>
                          <th className="text-left py-4 px-6 text-gray-700 dark:text-slate-300 font-medium">{t('Market')}</th>
                          <th className="text-right py-4 px-6 text-gray-700 dark:text-slate-300 font-medium">{t('Price')}</th>
                          <th className="text-right py-4 px-6 text-gray-700 dark:text-slate-300 font-medium">{t('24h Change')}</th>
                          <th className="text-right py-4 px-6 text-gray-700 dark:text-slate-300 font-medium">{t('24h Volume')}</th>
                          <th className="text-right py-4 px-6 text-gray-700 dark:text-slate-300 font-medium">{t('24h High/Low')}</th>
                          <th className="text-center py-4 px-6 text-gray-700 dark:text-slate-300 font-medium">{t('Action')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAndSortedMarkets.map((market, index) => {
                          const ticker = getTickerForMarket(market.id)
                          const isPositive = ticker ? parseFloat(ticker.changePercent) >= 0 : false
                          
                          return (
                            <motion.tr
                              key={market.id}
                              className="border-b border-gray-200 dark:border-slate-700/50 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors"
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.02 }}
                            >
                              <td className="py-4 px-6">
                                <div className="flex items-center space-x-3">
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs overflow-hidden ${
                                    hasCryptoLogo(market.baseAsset) 
                                      ? 'bg-gray-300 dark:bg-slate-700' 
                                      : 'bg-gradient-to-br from-purple-500 to-blue-500'
                                  }`}>
                                    {hasCryptoLogo(market.baseAsset) ? (
                                      <img
                                        src={getCryptoLogo(market.baseAsset)}
                                        alt={market.baseAsset}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                          e.currentTarget.style.display = 'none'
                                          const nextSibling = e.currentTarget.nextElementSibling as HTMLElement
                                          if (nextSibling) nextSibling.style.display = 'block'
                                        }}
                                      />
                                    ) : (
                                      <span>{market.baseAsset.slice(0, 2)}</span>
                                    )}
                                    <span className="hidden">{market.baseAsset.slice(0, 2)}</span>
                                  </div>
                                  <div>
                                    <div className="font-semibold text-gray-900 dark:text-white">{market.baseAsset}/{market.quoteAsset}</div>
                                    <div className="text-gray-500 dark:text-slate-400 text-xs">{market.status}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-6 text-right">
                                <div className="text-gray-900 dark:text-white font-medium">
                                  {ticker ? `$${parseFloat(ticker.price).toLocaleString()}` : '-'}
                                </div>
                              </td>
                              <td className="py-4 px-6 text-right">
                                {ticker && (
                                  <div className={`flex items-center justify-end ${isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                    {isPositive ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                                    {isPositive ? '+' : ''}{ticker.changePercent}%
                                  </div>
                                )}
                              </td>
                              <td className="py-4 px-6 text-right">
                                <div className="text-gray-900 dark:text-white">
                                  {ticker ? `$${(parseFloat(ticker.quoteVolume) / 1000000).toFixed(1)}M` : '-'}
                                </div>
                              </td>
                              <td className="py-4 px-6 text-right">
                                {ticker && (
                                  <div className="text-gray-900 dark:text-white text-sm">
                                    <div>${parseFloat(ticker.high).toLocaleString()}</div>
                                    <div className="text-gray-500 dark:text-slate-400">${parseFloat(ticker.low).toLocaleString()}</div>
                                  </div>
                                )}
                              </td>
                              <td className="py-4 px-6 text-center">
                                <Link href={{ pathname: '/app/markets/[marketId]', params: { marketId: market.id } }}>
                                  <Button size="sm" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                                    {t('Trade')}
                                  </Button>
                                </Link>
                              </td>
                            </motion.tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {filteredAndSortedMarkets.length === 0 && !isLoading && (
                <div className="text-center py-12">
                  <div className="text-gray-500 dark:text-slate-400 text-lg">{t('No markets found')}</div>
                  <div className="text-gray-400 dark:text-slate-500 text-sm mt-2">{t('Try adjusting your search criteria')}</div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}