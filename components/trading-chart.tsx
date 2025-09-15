'use client'

import { useState } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { 
  ResponsiveContainer, 
  ComposedChart, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip,
  Line,
  LineChart,
  Area,
  AreaChart,
  Bar,
  BarChart
} from 'recharts'

interface CandleData {
  timestamp: number
  open: string
  high: string
  low: string
  close: string
  volume: string
}

interface TradingChartProps {
  data?: CandleData[]
  marketId: string
}

type ChartType = 'line' | 'area' | 'candle'
type TimeFrame = '1m' | '5m' | '15m' | '1h' | '4h' | '1d'

export function TradingChart({ data, marketId }: TradingChartProps) {
  const [chartType, setChartType] = useState<ChartType>('line')
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('1h')
  const { t } = useTranslation()

  // Create sample data if no data is provided (for testing)
  const sampleData: CandleData[] = !data || data.length === 0 ? [
    { timestamp: Date.now() - 3600000 * 24, open: "65000", high: "65500", low: "64500", close: "65200", volume: "1.5" },
    { timestamp: Date.now() - 3600000 * 23, open: "65200", high: "65800", low: "65000", close: "65600", volume: "2.1" },
    { timestamp: Date.now() - 3600000 * 22, open: "65600", high: "66000", low: "65300", close: "65400", volume: "1.8" },
    { timestamp: Date.now() - 3600000 * 21, open: "65400", high: "65700", low: "64900", close: "65100", volume: "2.3" },
    { timestamp: Date.now() - 3600000 * 20, open: "65100", high: "65900", low: "65000", close: "65800", volume: "1.9" },
    { timestamp: Date.now() - 3600000 * 19, open: "65800", high: "66200", low: "65500", close: "66000", volume: "2.5" },
    { timestamp: Date.now() - 3600000 * 18, open: "66000", high: "66500", low: "65700", close: "66300", volume: "2.0" },
    { timestamp: Date.now() - 3600000 * 17, open: "66300", high: "66800", low: "66100", close: "66500", volume: "1.7" },
    { timestamp: Date.now() - 3600000 * 16, open: "66500", high: "66900", low: "66200", close: "66400", volume: "2.2" },
    { timestamp: Date.now() - 3600000 * 15, open: "66400", high: "66600", low: "65900", close: "66100", volume: "1.6" },
  ] : data

  // Transform data for chart
  const chartData = sampleData.map(candle => ({
    timestamp: candle.timestamp,
    time: new Date(candle.timestamp).toLocaleTimeString('tr-TR', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    }),
    price: parseFloat(candle.close),
    open: parseFloat(candle.open),
    high: parseFloat(candle.high),
    low: parseFloat(candle.low),
    close: parseFloat(candle.close),
    volume: parseFloat(candle.volume),
    candleHeight: Math.abs(parseFloat(candle.close) - parseFloat(candle.open)),
    isPositive: parseFloat(candle.close) >= parseFloat(candle.open)
  }))

  const currentPrice = chartData[chartData.length - 1]?.price || 0
  const previousPrice = chartData[chartData.length - 2]?.price || 0
  const priceChange = currentPrice - previousPrice
  const isPositive = priceChange >= 0

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-lg p-3 shadow-lg">
          <p className="text-gray-600 dark:text-slate-300 text-sm">{`${t('time')}: ${label}`}</p>
          {chartType === 'candle' ? (
            <div className="space-y-1">
              <p className="text-gray-900 dark:text-white font-semibold">{`${t('openPrice')}: $${data.open.toFixed(2)}`}</p>
              <p className="text-gray-900 dark:text-white font-semibold">{`${t('highPrice')}: $${data.high.toFixed(2)}`}</p>
              <p className="text-gray-900 dark:text-white font-semibold">{`${t('lowPrice')}: $${data.low.toFixed(2)}`}</p>
              <p className="text-gray-900 dark:text-white font-semibold">{`${t('closePrice')}: $${data.close.toFixed(2)}`}</p>
              <p className="text-gray-500 dark:text-slate-400 text-sm">{`${t('volume')}: ${data.volume.toFixed(4)}`}</p>
            </div>
          ) : (
            <>
              <p className="text-gray-900 dark:text-white font-semibold">
                {`${t('price')}: $${payload[0].value.toFixed(2)}`}
              </p>
              {data.volume && (
                <p className="text-gray-500 dark:text-slate-400 text-sm">
                  {`${t('volume')}: ${data.volume.toFixed(4)}`}
                </p>
              )}
            </>
          )}
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-4">
      {/* Chart Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="text-sm text-gray-600 dark:text-slate-400">{t('chartType')}:</div>
          <div className="flex space-x-1">
            {(['line', 'area', 'candle'] as ChartType[]).map((type) => (
              <button
                key={type}
                onClick={() => setChartType(type)}
                className={`px-3 py-1 text-xs rounded transition-colors ${
                  chartType === type
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-600'
                }`}
              >
                {t(type)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <div className="text-sm text-gray-600 dark:text-slate-400">{t('timeframe')}:</div>
          <div className="flex space-x-1">
            {(['1m', '5m', '15m', '1h', '4h', '1d'] as TimeFrame[]).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeFrame(tf)}
                className={`px-2 py-1 text-xs rounded transition-colors ${
                  timeFrame === tf
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-600'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-96 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'line' ? (
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
              <XAxis 
                dataKey="time" 
                stroke="currentColor"
                opacity={0.7}
                fontSize={12}
              />
              <YAxis 
                stroke="currentColor"
                opacity={0.7}
                fontSize={12}
                domain={['dataMin - 10', 'dataMax + 10']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="price" 
                stroke={isPositive ? "#10B981" : "#EF4444"}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: isPositive ? "#10B981" : "#EF4444" }}
              />
            </LineChart>
          ) : chartType === 'area' ? (
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
              <XAxis 
                dataKey="time" 
                stroke="currentColor"
                opacity={0.7}
                fontSize={12}
              />
              <YAxis 
                stroke="currentColor"
                opacity={0.7}
                fontSize={12}
                domain={['dataMin - 10', 'dataMax + 10']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="price" 
                stroke={isPositive ? "#10B981" : "#EF4444"}
                fill={isPositive ? "#10B981" : "#EF4444"}
                fillOpacity={0.1}
                strokeWidth={2}
              />
            </AreaChart>
          ) : (
            // Simple Candlestick Chart using multiple line charts
            <ComposedChart 
              data={chartData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
              <XAxis 
                dataKey="time" 
                stroke="currentColor"
                opacity={0.7}
                fontSize={12}
              />
              <YAxis 
                stroke="currentColor"
                opacity={0.7}
                fontSize={12}
                domain={['dataMin - 5', 'dataMax + 5']}
              />
              <Tooltip content={<CustomTooltip />} />
              
              {/* High-Low wicks */}
              <Line 
                type="monotone" 
                dataKey="high" 
                stroke="#666" 
                strokeWidth={1}
                dot={false}
                connectNulls={false}
                name="High"
              />
              
              <Line 
                type="monotone" 
                dataKey="low" 
                stroke="#666" 
                strokeWidth={1}
                dot={false}
                connectNulls={false}
                name="Low"
              />
              
              {/* Open-Close body lines */}
              <Line 
                type="monotone" 
                dataKey="open" 
                stroke="#8B5CF6" 
                strokeWidth={2}
                dot={{ r: 3, fill: "#8B5CF6" }}
                name="Open"
              />
              
              <Line 
                type="monotone" 
                dataKey="close" 
                stroke="#F59E0B" 
                strokeWidth={3}
                dot={{ r: 4, fill: "#F59E0B" }}
                name="Close"
              />
            </ComposedChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  )
}