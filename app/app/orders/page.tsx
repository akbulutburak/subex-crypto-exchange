'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from '@/hooks/useSession'
import { useTranslation } from '@/hooks/useTranslation'
import { useApiBase } from '@/hooks/useApiBase'
import { ArrowLeft, X } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface Order {
  id: number
  userId: number
  symbol?: string // Market ID (e.g., BTC-USDT)
  marketId?: string // Alternative field name
  side: 'buy' | 'sell'
  type: 'market' | 'limit'
  status: 'open' | 'filled' | 'cancelled' | 'partial'
  price: string
  quantity?: string // Alternative field name
  amount?: string // Alternative field name
  filled: string
  remaining: string
  createdAt: string
  updatedAt: string
}

type OrderStatus = 'all' | 'open' | 'filled' | 'cancelled'

export default function OrdersPage() {
  const { data: session, isLoading: sessionLoading } = useSession()
  const { t } = useTranslation()
  const apiBase = useApiBase()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<OrderStatus>('all')

  const user = session?.user
  const userId = session?.userId

  // Helper functions for order data
  const getOrderSymbol = (order: Order): string => {
    const symbol = order.symbol || order.marketId || 'UNKNOWN-PAIR'
    // Clean up the symbol display - remove redundant parts
    return symbol.replace(/[-_]/g, '/') // Convert BTC-USDT to BTC/USDT for better readability
  }

  const getOrderSide = (order: Order): string => {
    return order.side?.toUpperCase() || 'UNKNOWN'
  }

  const getOrderType = (order: Order): string => {
    return order.type?.toUpperCase() || 'UNKNOWN'
  }

  const getOrderStatus = (order: Order): string => {
    // Default to 'OPEN' for new orders if status is missing
    return order.status?.toUpperCase() || 'OPEN'
  }

  const getOrderQuantity = (order: Order): string => {
    const quantity = order.quantity || order.amount || '0'
    const numQuantity = parseFloat(quantity)
    
    // Smart formatting based on quantity size
    if (numQuantity >= 1000000) {
      return `${(numQuantity / 1000000).toFixed(2)}M`
    } else if (numQuantity >= 1000) {
      return `${(numQuantity / 1000).toFixed(2)}K`
    } else if (numQuantity >= 1) {
      return numQuantity.toLocaleString(undefined, { maximumFractionDigits: 4 })
    } else {
      return numQuantity.toFixed(8).replace(/\.?0+$/, '') // Remove trailing zeros
    }
  }

  const getOrderPrice = (order: Order): string => {
    const price = order.price || '0'
    const numPrice = parseFloat(price)
    
    // Smart formatting based on price size
    if (numPrice >= 1000) {
      return numPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })
    } else if (numPrice >= 1) {
      return numPrice.toFixed(4)
    } else {
      return numPrice.toFixed(8).replace(/\.?0+$/, '') // Remove trailing zeros
    }
  }

  // Get the base and quote assets from symbol
  const getAssetPair = (order: Order): { base: string; quote: string } => {
    const symbol = order.symbol || order.marketId || 'UNKNOWN-PAIR'
    const parts = symbol.split(/[-_/]/)
    return {
      base: parts[0] || 'UNKNOWN',
      quote: parts[1] || 'PAIR'
    }
  }

  // Fetch user orders
  const ordersQuery = useQuery({
    queryKey: ['orders', userId],
    queryFn: async (): Promise<Order[]> => {
      if (!userId) return []
      
      const response = await fetch(`${apiBase}/api/v1/users/${userId}/orders?_sort=createdAt&_order=desc`)
      if (!response.ok) throw new Error('Failed to fetch orders')
      return response.json()
    },
    enabled: !!userId,
  })

  const orders = ordersQuery.data || []
  const isLoading = sessionLoading || ordersQuery.isLoading

  // Cancel order mutation
  const cancelOrderMutation = useMutation({
    mutationFn: async (orderId: number) => {
      const response = await fetch(`${apiBase}/api/v1/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'cancelled' }),
      })
      if (!response.ok) throw new Error('Failed to cancel order')
      return response.json()
    },
    onSuccess: () => {
      // Refetch orders after successful cancellation
      queryClient.invalidateQueries({ queryKey: ['orders', userId] })
    },
  })

  // Filter orders based on active tab
  const getFilteredOrders = () => {
    if (activeTab === 'all') {
      return orders
    }
    return orders.filter(order => order.status === activeTab)
  }

  const filteredOrders = getFilteredOrders()

  const handleCancelOrder = (orderId: number) => {
    cancelOrderMutation.mutate(orderId)
  }

  if (sessionLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-900 text-gray-900 dark:text-white transition-colors duration-200">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
              <div className="text-gray-500 dark:text-slate-400">{t('Loading...')}</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!userId) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-900 text-gray-900 dark:text-white flex items-center justify-center transition-colors duration-200">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">{t('Authentication Required')}</h2>
          <p className="text-gray-600 dark:text-slate-400 mb-6">{t('Please log in to view your orders')}</p>
          <Link href="/auth/login">
            <Button>Go to Login</Button>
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
                <h1 className="text-2xl font-bold">{t('My Orders')}</h1>
                <p className="text-gray-500 dark:text-slate-400">{t('Welcome,')} {user?.name || 'User'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 p-6 transition-colors duration-200">
            <p className="text-gray-500 dark:text-slate-400 text-sm mb-2">{t('Total Orders')}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{orders.length}</p>
            <div className="text-xs text-gray-400 dark:text-slate-500 mt-1">{t('All time')}</div>
          </div>
          <div className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 p-6 transition-colors duration-200">
            <p className="text-gray-500 dark:text-slate-400 text-sm mb-2">{t('Open Orders')}</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {orders.filter(o => o.status === 'open').length}
            </p>
            <div className="text-xs text-gray-400 dark:text-slate-500 mt-1">{t('Active')}</div>
          </div>
          <div className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 p-6 transition-colors duration-200">
            <p className="text-gray-500 dark:text-slate-400 text-sm mb-2">{t('Filled Orders')}</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {orders.filter(o => o.status === 'filled').length}
            </p>
            <div className="text-xs text-gray-400 dark:text-slate-500 mt-1">{t('Completed')}</div>
          </div>
          <div className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 p-6 transition-colors duration-200">
            <p className="text-gray-500 dark:text-slate-400 text-sm mb-2">{t('Success Rate')}</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {orders.length > 0 ? 
                Math.round((orders.filter(o => o.status === 'filled').length / orders.length) * 100)
                : 0}%
            </p>
            <div className="text-xs text-gray-400 dark:text-slate-500 mt-1">{t('Fill ratio')}</div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 p-6 mb-6 transition-colors duration-200">
          <div className="flex space-x-1 bg-gray-100 dark:bg-slate-700/30 rounded-lg p-1">
            {(['all', 'open', 'filled', 'cancelled'] as OrderStatus[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === tab
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-slate-600/50'
                }`}
              >
                {t(tab.charAt(0).toUpperCase() + tab.slice(1))}
                <span className="ml-2 text-xs">
                  ({tab === 'all' ? orders.length : orders.filter(o => o.status === tab).length})
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        <div className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 overflow-hidden transition-colors duration-200">
          {/* Loading State */}
          {isLoading && (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <div className="text-gray-500 dark:text-slate-400">{t('Loading...')}</div>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && filteredOrders.length === 0 && (
            <div className="p-8 text-center">
              <h3 className="text-lg font-medium text-gray-500 dark:text-slate-400 mb-2">{t('No orders found')}</h3>
              <p className="text-gray-400 dark:text-slate-500">
                {activeTab === 'all' 
                  ? t("Start trading to see your orders here")
                  : `${t('No')} ${t(activeTab)} ${t('orders found')}`}
              </p>
              <Link href="/app/markets" className="inline-block mt-4">
                <Button>{t('Start Trading')}</Button>
              </Link>
            </div>
          )}

          {/* Orders List */}
          {!isLoading && filteredOrders.length > 0 && (
            <div className="divide-y divide-gray-200 dark:divide-slate-700/30">
              {filteredOrders.map((order) => (
                <div key={order.id} className="p-4 hover:bg-gray-50 dark:hover:bg-slate-700/20 transition-colors">
                  {/* Mobile Layout */}
                  <div className="lg:hidden space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">{getOrderSymbol(order)}</div>
                        <div className="text-sm text-gray-500 dark:text-slate-400">
                          {getOrderSide(order)} • {getOrderType(order)}
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        order.status === 'open' ? 'text-blue-400 bg-blue-400/10' :
                        order.status === 'filled' ? 'text-green-400 bg-green-400/10' :
                        order.status === 'cancelled' ? 'text-red-400 bg-red-400/10' :
                        'text-yellow-400 bg-yellow-400/10'
                      }`}>
                        {getOrderStatus(order)}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-gray-500 dark:text-slate-400">{t('Price')}</div>
                        <div className="font-mono text-gray-900 dark:text-white">${getOrderPrice(order)}</div>
                      </div>
                      <div>
                        <div className="text-gray-500 dark:text-slate-400">{t('Quantity')}</div>
                        <div className="font-mono text-gray-900 dark:text-white">{getOrderQuantity(order)}</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-gray-400 dark:text-slate-400">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </div>
                      {(order.status === 'open' || !order.status) && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleCancelOrder(order.id)}
                          disabled={cancelOrderMutation.isPending}
                          className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                        >
                          <X className="w-4 h-4 mr-1" />
                          {t('Cancel')}
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Desktop Layout */}
                  <div className="hidden lg:flex lg:items-center lg:justify-between">
                    <div className="flex items-center space-x-3">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">{getOrderSymbol(order)}</div>
                        <div className="text-sm text-gray-500 dark:text-slate-400">
                          {getOrderSide(order)} • {getOrderType(order)}
                        </div>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="font-mono text-gray-900 dark:text-white">${getOrderPrice(order)}</div>
                      <div className="text-sm text-gray-500 dark:text-slate-400">
                        {getOrderQuantity(order)}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        order.status === 'open' ? 'text-blue-400 bg-blue-400/10' :
                        order.status === 'filled' ? 'text-green-400 bg-green-400/10' :
                        order.status === 'cancelled' ? 'text-red-400 bg-red-400/10' :
                        'text-yellow-400 bg-yellow-400/10'
                      }`}>
                        {getOrderStatus(order)}
                      </div>
                      <div className="text-xs text-gray-400 dark:text-slate-400 mt-1">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-center">
                      {(order.status === 'open' || !order.status) ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleCancelOrder(order.id)}
                          disabled={cancelOrderMutation.isPending}
                          className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      ) : (
                        <span className="text-gray-400 dark:text-slate-500 text-xs">—</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
