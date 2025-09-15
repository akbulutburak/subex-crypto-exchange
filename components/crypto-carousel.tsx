'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { getCryptoLogo, hasCryptoLogo } from '@/lib/constants/crypto-logos'

interface CryptoData {
  symbol: string
  icon: string
  name: string
  price: string
  change: string
  changePercent: string
  color: string
  volume: string
}

export function CryptoCarousel() {
  const [mounted, setMounted] = useState(false)
  const [cryptoData, setCryptoData] = useState<CryptoData[]>([])
  const t = useTranslations('markets')

  useEffect(() => {
    setMounted(true)
    fetchCryptoData()
  }, [])

  const fetchCryptoData = async () => {
    try {
      // Fetch assets and tickers
      const [assetsRes, tickersRes] = await Promise.all([
        fetch('http://localhost:7070/api/v1/assets'),
        fetch('http://localhost:7070/api/v1/tickers')
      ])
      
      const assets = await assetsRes.json()
      const tickers = await tickersRes.json()
      
              // Combine data
      const combined = assets.slice(0, 7).map((asset: any) => {
        const ticker = tickers.find((t: any) => t.symbol === `${asset.symbol}-USDT`)
        const logoUrl = hasCryptoLogo(asset.symbol) ? getCryptoLogo(asset.symbol) : asset.icon
        
        console.log(`Asset: ${asset.symbol}, hasCryptoLogo: ${hasCryptoLogo(asset.symbol)}, logoUrl: ${logoUrl}`)
        
        return {
          symbol: asset.symbol,
          icon: logoUrl,
          name: asset.name,
          price: ticker?.price || '0.00',
          change: ticker?.change || '0.00',
          changePercent: ticker?.changePercent || '0.00',
          color: asset.color,
          volume: ticker?.quoteVolume || '0'
        }
      })
      
      setCryptoData(combined)
    } catch (error) {
      console.error('Failed to fetch crypto data:', error)
    }
  }

  if (!mounted || cryptoData.length === 0) {
    return (
      <div className="w-full overflow-hidden bg-gray-100/50 dark:bg-slate-900/50 py-4 transition-colors duration-200">
        <div className="flex space-x-4 animate-pulse">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex-shrink-0 w-64 h-20 bg-gray-200 dark:bg-slate-800 rounded-lg"></div>
          ))}
        </div>
      </div>
    )
  }

  // Duplicate data for infinite scroll effect
  const infiniteData = [...cryptoData, ...cryptoData, ...cryptoData]

  return (
    <div className="w-full overflow-hidden bg-gradient-to-r from-gray-100/80 via-gray-200/50 to-gray-100/80 dark:from-slate-900/80 dark:via-purple-900/50 dark:to-slate-900/80 py-6 border-y border-gray-200/50 dark:border-slate-700/50 transition-colors duration-200">
      <motion.div 
        className="flex space-x-6"
        animate={{ x: [-1920, 0] }}
        transition={{
          duration: 60,
          repeat: Infinity,
          ease: "linear"
        }}
      >
        {infiniteData.map((crypto, index) => {
          const isPositive = parseFloat(crypto.changePercent) >= 0
          
          return (
            <motion.div
              key={`${crypto.symbol}-${index}`}
              className="flex-shrink-0 w-72 bg-white/80 dark:bg-slate-800/60 backdrop-blur-sm rounded-xl p-4 border border-gray-200/50 dark:border-slate-700/50 hover:border-gray-300 dark:hover:border-slate-600 transition-all duration-300"
              whileHover={{ scale: 1.02, y: -2 }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold overflow-hidden"
                    style={{ backgroundColor: crypto.color + '20', color: crypto.color }}
                  >
                    {crypto.icon.startsWith('http') ? (
                      <img
                        src={crypto.icon}
                        alt={crypto.symbol}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                          const nextSibling = e.currentTarget.nextElementSibling as HTMLElement
                          if (nextSibling) nextSibling.style.display = 'block'
                        }}
                      />
                    ) : (
                      <span className="text-lg">{crypto.icon}</span>
                    )}
                    <span className="text-lg hidden">🪙</span>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">{crypto.symbol}</div>
                    <div className="text-xs text-gray-500 dark:text-slate-400">{crypto.name}</div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="font-bold text-gray-900 dark:text-white">${parseFloat(crypto.price).toLocaleString()}</div>
                  <div className={`flex items-center text-sm ${isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {isPositive ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                    {isPositive ? '+' : ''}{crypto.changePercent}%
                  </div>
                </div>
              </div>
              
              <div className="mt-3 flex justify-between text-xs text-gray-500 dark:text-slate-400">
                <span>Volume</span>
                <span>${(parseFloat(crypto.volume) / 1000000).toFixed(1)}M</span>
              </div>
            </motion.div>
          )
        })}
      </motion.div>
    </div>
  )
}