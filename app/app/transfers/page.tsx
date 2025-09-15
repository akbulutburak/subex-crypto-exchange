'use client'

import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useSession } from '@/hooks/useSession'
import { useApiBase } from '@/hooks/useApiBase'
import { useClipboard } from '@/hooks/useClipboard'
import { useTranslation } from '@/hooks/useTranslation'
import { useSearchParams } from 'next/navigation'
import { 
  ArrowLeft, 
  Download, 
  Upload, 
  Copy, 
  Check, 
  ExternalLink,
  Filter,
  X,
  AlertTriangle,
  RefreshCw
} from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DepositQRModal } from '@/components/deposit-qr-modal'
import { formatDistanceToNow } from 'date-fns'

// Types and Interfaces
interface Transfer {
  id: number
  userId: number
  type: 'deposit' | 'withdraw'
  asset: string
  network: string
  amount: string
  status: 'pending' | 'confirmed' | 'completed' | 'failed'
  txid?: string
  address?: string
  fee?: string
  confirmations?: number
  requiredConfirmations?: number
  createdAt: string
  updatedAt: string
}

interface Address {
  id: number
  userId: number
  asset: string
  network: string
  address: string
  tag?: string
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

type TransferType = 'all' | 'deposit' | 'withdraw'
type TransferStatus = 'all' | 'pending' | 'confirmed' | 'completed' | 'failed'

// Validation Schema
const transferSchema = z.object({
  type: z.enum(['deposit', 'withdraw']),
  asset: z.string().min(1, 'Asset is required'),
  network: z.string().min(1, 'Network is required'),
  amount: z.string()
    .min(1, 'Amount is required')
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, 'Amount must be a positive number'),
  address: z.string().optional(),
})

type TransferFormData = z.infer<typeof transferSchema>

// Networks configuration
const NETWORKS = {
  BTC: ['Bitcoin'],
  ETH: ['Ethereum'],
  USDT: ['Ethereum', 'TRON', 'BSC'],
  BNB: ['BSC', 'Ethereum'],
  XRP: ['XRP'],
  ADA: ['Cardano'],
  DOGE: ['Dogecoin'],
  SOL: ['Solana'],
} as const

export default function TransfersPage() {
  const { data: session, isLoading: sessionLoading } = useSession()
  const apiBase = useApiBase()
  const queryClient = useQueryClient()
  const clipboard = useClipboard()
  const { t } = useTranslation()
  const searchParams = useSearchParams()

  const [activeTab, setActiveTab] = useState<TransferType>('all')
  const [statusFilter, setStatusFilter] = useState<TransferStatus>('all')
  const [showForm, setShowForm] = useState(false)
  const [showDepositModal, setShowDepositModal] = useState(false)

  const user = session?.user
  const userId = session?.userId

  // Check URL params for auto-opening form
  useEffect(() => {
    const type = searchParams.get('type')
    if (type === 'deposit') {
      setShowDepositModal(true)
      setActiveTab(type)
    } else if (type === 'withdraw') {
      setShowForm(true)
      setActiveTab(type)
    }
  }, [searchParams])

  // Fetch transfers
  const transfersQuery = useQuery({
    queryKey: ['transfers', userId],
    queryFn: async (): Promise<Transfer[]> => {
      if (!userId) return []
      
      const response = await fetch(`${apiBase}/api/v1/transfers?userId=${userId}&_sort=createdAt&_order=desc`)
      if (!response.ok) throw new Error('Failed to fetch transfers')
      return response.json()
    },
    enabled: !!userId,
  })

  // Fetch addresses
  const addressesQuery = useQuery({
    queryKey: ['addresses', userId],
    queryFn: async (): Promise<Address[]> => {
      if (!userId) return []
      
      const response = await fetch(`${apiBase}/api/v1/users/${userId}/addresses`)
      if (!response.ok) throw new Error('Failed to fetch addresses')
      return response.json()
    },
    enabled: !!userId,
  })

  // Fetch assets
  const assetsQuery = useQuery({
    queryKey: ['assets'],
    queryFn: async (): Promise<Asset[]> => {
      const response = await fetch(`${apiBase}/api/v1/assets`)
      if (!response.ok) throw new Error('Failed to fetch assets')
      return response.json()
    },
  })

  // Create transfer mutation
  const createTransferMutation = useMutation({
    mutationFn: async (data: TransferFormData) => {
      const response = await fetch(`${apiBase}/api/v1/transfers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          type: data.type,
          asset: data.asset,
          network: data.network,
          amount: data.amount,
          address: data.address,
          status: 'pending',
          txid: `FAKE-TX-${Date.now()}`,
          createdAt: new Date().toISOString(),
        }),
      })
      if (!response.ok) throw new Error('Failed to create transfer')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transfers', userId] })
      setShowForm(false)
    },
  })

  const handleDepositClick = () => {
    setShowDepositModal(true)
  }

  const transfers = transfersQuery.data || []
  const addresses = addressesQuery.data || []
  const assets = assetsQuery.data || []
  const isLoading = sessionLoading || transfersQuery.isLoading || addressesQuery.isLoading || assetsQuery.isLoading

  // Form setup
  const form = useForm<TransferFormData>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      type: searchParams.get('type') === 'deposit' || searchParams.get('type') === 'withdraw' 
        ? searchParams.get('type') as 'deposit' | 'withdraw'
        : 'deposit',
      asset: '',
      network: '',
      amount: '',
      address: '',
    },
  })

  const watchedType = form.watch('type')
  const watchedAsset = form.watch('asset')

  const onSubmit = (data: TransferFormData) => {
    createTransferMutation.mutate(data)
  }

  const getFilteredTransfers = () => {
    let filtered = transfers

    if (activeTab !== 'all') {
      filtered = filtered.filter(transfer => transfer.type === activeTab)
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(transfer => transfer.status === statusFilter)
    }

    return filtered
  }

  const filteredTransfers = getFilteredTransfers()

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-400/10'
      case 'confirmed': return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-400/10'
      case 'completed': return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-400/10'
      case 'failed': return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-400/10'
      default: return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-400/10'
    }
  }

  const getTypeColor = (type: string) => {
    return type === 'deposit' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
  }

  if (sessionLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-900 text-gray-900 dark:text-white transition-colors duration-200">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-600 dark:border-slate-400 mx-auto"></div>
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
          <p className="text-gray-600 dark:text-slate-400 mb-6">{t('Please log in to view transfers')}</p>
          <Link href="/auth/login">
            <Button>{t('Go to Login')}</Button>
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
              <Link href="/app/portfolio">
                <Button variant="ghost" size="sm" className="text-gray-500 dark:text-slate-400 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/20">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  {t('Back to Portfolio')}
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">{t('Transfers')}</h1>
                <p className="text-gray-500 dark:text-slate-400">{t('Deposit & Withdraw')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                <Download className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold">{t('Deposit')}</h3>
                <p className="text-gray-500 dark:text-slate-400">{t('Add funds to your account')}</p>
              </div>
            </div>
            <Button 
              onClick={handleDepositClick}
              className="w-full bg-green-600 hover:bg-green-700 text-white"
            >
              {t('Make Deposit')}
            </Button>
          </div>

          <div className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center">
                <Upload className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold">{t('Withdraw')}</h3>
                <p className="text-gray-500 dark:text-slate-400">{t('Send funds from your account')}</p>
              </div>
            </div>
            <Button 
              onClick={() => { setShowForm(true); form.setValue('type', 'withdraw') }}
              className="w-full bg-red-600 hover:bg-red-700 text-white"
            >
              {t('Make Withdrawal')}
            </Button>
          </div>
        </div>

        {/* Transfer Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">
                  {watchedType === 'deposit' ? t('Deposit Funds') : t('Withdraw Funds')}
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowForm(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {/* Asset Selection */}
                <div>
                  <Label htmlFor="asset" className="text-gray-700 dark:text-gray-300">{t('Asset')}</Label>
                  <select
                    {...form.register('asset')}
                    className="w-full mt-2 px-3 py-2 bg-gray-100 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-md text-gray-900 dark:text-white focus:border-green-500 dark:focus:border-green-500 focus:ring-green-500"
                  >
                    <option value="">{t('Select Asset')}</option>
                    {assets.map((asset) => (
                      <option key={asset.id} value={asset.symbol}>
                        {asset.name} ({asset.symbol})
                      </option>
                    ))}
                  </select>
                  {form.formState.errors.asset && (
                    <p className="text-red-500 dark:text-red-400 text-sm mt-1">{form.formState.errors.asset.message}</p>
                  )}
                </div>

                {/* Network Selection */}
                <div>
                  <Label htmlFor="network" className="text-gray-700 dark:text-gray-300">{t('Network')}</Label>
                  <select
                    {...form.register('network')}
                    className="w-full mt-2 px-3 py-2 bg-gray-100 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-md text-gray-900 dark:text-white focus:border-green-500 dark:focus:border-green-500 focus:ring-green-500"
                    disabled={!watchedAsset}
                  >
                    <option value="">{t('Select Network')}</option>
                    {watchedAsset && NETWORKS[watchedAsset as keyof typeof NETWORKS]?.map((network) => (
                      <option key={network} value={network}>
                        {network}
                      </option>
                    ))}
                  </select>
                  {form.formState.errors.network && (
                    <p className="text-red-500 dark:text-red-400 text-sm mt-1">{form.formState.errors.network.message}</p>
                  )}
                </div>

                {/* Amount */}
                <div>
                  <Label htmlFor="amount" className="text-gray-700 dark:text-gray-300">{t('Amount')}</Label>
                  <Input
                    {...form.register('amount')}
                    type="number"
                    step="any"
                    placeholder="0.00"
                    className="mt-2 bg-gray-100 dark:bg-slate-700 border-gray-300 dark:border-slate-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-slate-400 focus:border-green-500 dark:focus:border-green-500 focus:ring-green-500"
                  />
                  {form.formState.errors.amount && (
                    <p className="text-red-500 dark:text-red-400 text-sm mt-1">{form.formState.errors.amount.message}</p>
                  )}
                </div>

                {/* Address for withdrawals */}
                {watchedType === 'withdraw' && (
                  <div>
                    <Label htmlFor="address" className="text-gray-700 dark:text-gray-300">{t('Destination Address')}</Label>
                    <Input
                      {...form.register('address')}
                      placeholder={t('Enter destination address')}
                      className="mt-2 bg-gray-100 dark:bg-slate-700 border-gray-300 dark:border-slate-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-slate-400 focus:border-green-500 dark:focus:border-green-500 focus:ring-green-500"
                    />
                    {form.formState.errors.address && (
                      <p className="text-red-500 dark:text-red-400 text-sm mt-1">{form.formState.errors.address.message}</p>
                    )}
                  </div>
                )}

                <div className="flex space-x-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowForm(false)}
                    className="flex-1 border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700"
                  >
                    {t('Cancel')}
                  </Button>
                  <Button
                    type="submit"
                    disabled={createTransferMutation.isPending}
                    className={`flex-1 text-white ${
                      watchedType === 'deposit' 
                        ? 'bg-green-600 hover:bg-green-700' 
                        : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    {createTransferMutation.isPending ? t('Processing...') : t('Submit')}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Transfer List */}
        <div className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 overflow-hidden">
          {/* Filters */}
          <div className="p-6 border-b border-gray-200 dark:border-slate-700/50">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">{t('Transfer History')}</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => transfersQuery.refetch()}
                disabled={transfersQuery.isFetching}
              >
                <RefreshCw className={`w-4 h-4 ${transfersQuery.isFetching ? 'animate-spin' : ''}`} />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Type Filter */}
              <div>
                <Label className="text-gray-500 dark:text-slate-400">{t('Type')}</Label>
                <select
                  value={activeTab}
                  onChange={(e) => setActiveTab(e.target.value as TransferType)}
                  className="w-full mt-2 px-3 py-2 bg-gray-100 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-md text-gray-900 dark:text-white"
                >
                  <option value="all">{t('All Types')}</option>
                  <option value="deposit">{t('Deposits')}</option>
                  <option value="withdraw">{t('Withdrawals')}</option>
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <Label className="text-gray-500 dark:text-slate-400">{t('Status')}</Label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as TransferStatus)}
                  className="w-full mt-2 px-3 py-2 bg-gray-100 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-md text-gray-900 dark:text-white"
                >
                  <option value="all">{t('All Statuses')}</option>
                  <option value="pending">{t('Pending')}</option>
                  <option value="confirmed">{t('Confirmed')}</option>
                  <option value="completed">{t('Completed')}</option>
                  <option value="failed">{t('Failed')}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600 dark:border-slate-400 mx-auto mb-4"></div>
              <div className="text-gray-500 dark:text-slate-400">{t('Loading transfers...')}</div>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && filteredTransfers.length === 0 && (
            <div className="p-8 text-center">
              <AlertTriangle className="w-12 h-12 text-gray-400 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-500 dark:text-slate-400 mb-2">{t('No transfers found')}</h3>
              <p className="text-gray-400 dark:text-slate-500">
                {activeTab === 'all' ? t("You haven't made any transfers yet") : t(`No ${activeTab} transfers found`)}
              </p>
            </div>
          )}

          {/* Transfer List */}
          {!isLoading && filteredTransfers.length > 0 && (
            <div className="divide-y divide-gray-200/30 dark:divide-slate-700/30">
              {filteredTransfers.map((transfer) => (
                <div key={transfer.id} className="p-6 hover:bg-gray-50 dark:hover:bg-slate-700/20 transition-colors">
                  {/* Mobile Layout */}
                  <div className="lg:hidden space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          transfer.type === 'deposit' ? 'bg-green-500/20' : 'bg-red-500/20'
                        }`}>
                          {transfer.type === 'deposit' ? (
                            <Download className="w-5 h-5 text-green-600 dark:text-green-400" />
                          ) : (
                            <Upload className="w-5 h-5 text-red-600 dark:text-red-400" />
                          )}
                        </div>
                        <div>
                          <div className={`font-medium ${getTypeColor(transfer.type)}`}>
                            {transfer.type.toUpperCase()}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-slate-400">{transfer.asset} • {transfer.network}</div>
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(transfer.status)}`}>
                        {transfer.status.toUpperCase()}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-gray-500 dark:text-slate-400">{t('Amount')}</div>
                        <div className="font-mono">{parseFloat(transfer.amount).toLocaleString()} {transfer.asset}</div>
                      </div>
                      <div>
                        <div className="text-gray-500 dark:text-slate-400">{t('Date')}</div>
                        <div>{new Date(transfer.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>

                    {transfer.txid && (
                      <div className="flex items-center space-x-2">
                        <div className="text-sm text-gray-500 dark:text-slate-400">TxID:</div>
                        <div className="text-sm font-mono text-gray-700 dark:text-slate-300 truncate flex-1">
                          {transfer.txid.slice(0, 20)}...
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => clipboard.copy(transfer.txid!)}
                          className="p-1"
                        >
                          {clipboard.copied ? (
                            <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Desktop Layout */}
                  <div className="hidden lg:grid lg:grid-cols-7 lg:gap-4 lg:items-center">
                    {/* Type & Asset */}
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        transfer.type === 'deposit' ? 'bg-green-500/20' : 'bg-red-500/20'
                      }`}>
                        {transfer.type === 'deposit' ? (
                          <Download className="w-4 h-4 text-green-600 dark:text-green-400" />
                        ) : (
                          <Upload className="w-4 h-4 text-red-600 dark:text-red-400" />
                        )}
                      </div>
                      <div>
                        <div className={`font-medium ${getTypeColor(transfer.type)}`}>
                          {transfer.type.toUpperCase()}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-slate-400">{transfer.asset}</div>
                      </div>
                    </div>

                    {/* Network */}
                    <div>
                      <div className="text-sm font-medium">{transfer.network}</div>
                    </div>

                    {/* Amount */}
                    <div className="text-right">
                      <div className="font-mono">{parseFloat(transfer.amount).toLocaleString()}</div>
                      <div className="text-xs text-gray-500 dark:text-slate-400">{transfer.asset}</div>
                    </div>

                    {/* Status */}
                    <div>
                      <div className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(transfer.status)}`}>
                        {transfer.status.toUpperCase()}
                      </div>
                    </div>

                    {/* TxID */}
                    <div>
                      {transfer.txid ? (
                        <div className="flex items-center space-x-2">
                          <div className="font-mono text-sm truncate max-w-[120px]">
                            {transfer.txid.slice(0, 12)}...
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => clipboard.copy(transfer.txid!)}
                            className="p-1"
                          >
                            {clipboard.copied ? (
                              <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      ) : (
                        <span className="text-gray-400 dark:text-slate-500 text-xs">—</span>
                      )}
                    </div>

                    {/* Date */}
                    <div>
                      <div className="text-sm">{new Date(transfer.createdAt).toLocaleDateString()}</div>
                      <div className="text-xs text-gray-500 dark:text-slate-400">
                        {formatDistanceToNow(new Date(transfer.createdAt))} ago
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="text-center">
                      {transfer.txid && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(`https://etherscan.io/tx/${transfer.txid}`, '_blank')}
                          className="p-1"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* New Deposit QR Modal Component */}
      <DepositQRModal 
        isOpen={showDepositModal}
        onClose={() => setShowDepositModal(false)}
        initialAsset="BTC"
      />
    </div>
  )
}
