'use client'

import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { 
  X, 
  Copy, 
  Check, 
  AlertTriangle 
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useClipboard } from '@/hooks/useClipboard'

interface DepositQRModalProps {
  isOpen: boolean
  onClose: () => void
  initialAsset?: string
}

const NETWORKS: { [key: string]: string[] } = {
  BTC: ['Bitcoin', 'Bitcoin Segwit', 'Bitcoin Bech32'],
  ETH: ['Ethereum'],
  USDT: ['Ethereum', 'TRON', 'BSC'],
  BNB: ['BSC', 'Ethereum'],
  XRP: ['XRP'],
  ADA: ['Cardano'],
  DOGE: ['Dogecoin'],
  SOL: ['Solana']
}

export function DepositQRModal({ isOpen, onClose, initialAsset = 'BTC' }: DepositQRModalProps) {
  const [selectedAsset, setSelectedAsset] = useState(initialAsset)
  const [selectedNetwork, setSelectedNetwork] = useState(NETWORKS[initialAsset]?.[0] || 'Bitcoin')
  const [generatedAddress, setGeneratedAddress] = useState('')
  const clipboard = useClipboard()

  // Generate crypto address function
  const generateCryptoAddress = (asset: string, network: string): string => {
    const addressPrefixes: { [key: string]: { [key: string]: string } } = {
      BTC: {
        Bitcoin: '1',
        'Bitcoin Segwit': '3',
        'Bitcoin Bech32': 'bc1'
      },
      ETH: {
        Ethereum: '0x'
      },
      USDT: {
        Ethereum: '0x',
        TRON: 'T',
        BSC: '0x'
      },
      BNB: {
        BSC: '0x',
        Ethereum: '0x'
      },
      XRP: {
        XRP: 'r'
      },
      ADA: {
        Cardano: 'addr1'
      },
      DOGE: {
        Dogecoin: 'D'
      },
      SOL: {
        Solana: '1'
      }
    }

    const prefix = addressPrefixes[asset]?.[network] || '1'
    const characters = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
    let address = prefix
    
    // Generate random address based on network type
    if (network === 'Ethereum' || network === 'BSC') {
      // Ethereum-style address
      address = '0x'
      for (let i = 0; i < 40; i++) {
        address += Math.floor(Math.random() * 16).toString(16)
      }
    } else if (network === 'TRON') {
      // TRON address
      address = 'T'
      for (let i = 0; i < 33; i++) {
        address += characters.charAt(Math.floor(Math.random() * characters.length))
      }
    } else if (network === 'Bitcoin Bech32') {
      // Bech32 address
      address = 'bc1'
      for (let i = 0; i < 39; i++) {
        address += characters.charAt(Math.floor(Math.random() * characters.length))
      }
    } else {
      // Standard address format
      for (let i = 0; i < 32; i++) {
        address += characters.charAt(Math.floor(Math.random() * characters.length))
      }
    }
    
    return address
  }

  // Initialize address when component mounts or asset/network changes
  useState(() => {
    const address = generateCryptoAddress(selectedAsset, selectedNetwork)
    setGeneratedAddress(address)
  })

  const handleAssetChange = (asset: string) => {
    setSelectedAsset(asset)
    const networks = NETWORKS[asset] || ['Bitcoin']
    setSelectedNetwork(networks[0])
    const address = generateCryptoAddress(asset, networks[0])
    setGeneratedAddress(address)
  }

  const handleNetworkChange = (network: string) => {
    setSelectedNetwork(network)
    const address = generateCryptoAddress(selectedAsset, network)
    setGeneratedAddress(address)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Deposit {selectedAsset}</h3>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors p-1 hover:bg-gray-100 dark:hover:bg-slate-700 rounded"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Asset Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700 dark:text-slate-300">Select Asset</Label>
            <select
              value={selectedAsset}
              onChange={(e) => handleAssetChange(e.target.value)}
              className="w-full bg-gray-100 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg px-3 py-2.5 text-gray-900 dark:text-white focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-colors"
            >
              {Object.keys(NETWORKS).map((asset) => (
                <option key={asset} value={asset}>
                  {asset}
                </option>
              ))}
            </select>
          </div>

          {/* Network Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700 dark:text-slate-300">Select Network</Label>
            <select
              value={selectedNetwork}
              onChange={(e) => handleNetworkChange(e.target.value)}
              className="w-full bg-gray-100 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg px-3 py-2.5 text-gray-900 dark:text-white focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-colors"
            >
              {NETWORKS[selectedAsset]?.map((network) => (
                <option key={network} value={network}>
                  {network}
                </option>
              ))}
            </select>
          </div>

          {/* QR Code - Centered and Styled */}
          <div className="flex justify-center">
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <QRCodeSVG 
                value={generatedAddress}
                size={220}
                level="M"
                includeMargin={true}
                className="mx-auto"
              />
            </div>
          </div>

          {/* Address */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700 dark:text-slate-300">Deposit Address</Label>
            <div className="flex items-center space-x-2">
              <Input
                value={generatedAddress}
                readOnly
                className="flex-1 bg-gray-100 dark:bg-slate-700 border-gray-300 dark:border-slate-600 text-sm font-mono text-gray-900 dark:text-slate-200 focus:border-green-500 dark:focus:border-green-500"
              />
              <Button
                onClick={() => clipboard.copy(generatedAddress)}
                variant="outline"
                size="sm"
                className="px-3 border-gray-300 dark:border-slate-600 hover:border-green-500 hover:bg-green-500/10 text-gray-700 dark:text-slate-300"
              >
                {clipboard.copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {/* Warning */}
          <div className="bg-yellow-50 dark:bg-yellow-500/10 border border-yellow-200 dark:border-yellow-500/20 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-yellow-800 dark:text-yellow-200">
                <p className="font-medium mb-1">Important:</p>
                <p>Only send {selectedAsset} to this address on the {selectedNetwork} network. Sending other assets or using wrong network will result in permanent loss.</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-2">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 border-gray-300 dark:border-slate-600 hover:border-gray-400 dark:hover:border-slate-500 text-gray-700 dark:text-slate-300"
            >
              Close
            </Button>
            <Button
              onClick={() => clipboard.copy(generatedAddress)}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
            >
              {clipboard.copied ? 'Copied!' : 'Copy Address'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}