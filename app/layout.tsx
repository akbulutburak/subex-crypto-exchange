import './globals.css'
import type { Metadata } from 'next'
import { Inter, Orbitron } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getMessages } from 'next-intl/server'
import { Providers } from './providers'

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  preload: true,
})
const orbitron = Orbitron({ 
  subsets: ['latin'],
  variable: '--font-orbitron',
  display: 'swap',
  preload: true,
  fallback: ['monospace', 'system-ui']
})

export const metadata: Metadata = {
  title: 'Subex - Next-Generation Crypto Exchange Platform',
  description: 'Trade cryptocurrencies with advanced tools, real-time data, and institutional-grade security. Join 500,000+ traders worldwide on Subex.',
  keywords: 'cryptocurrency, crypto exchange, trading, bitcoin, ethereum, defi, blockchain',
  authors: [{ name: 'Subex Team' }],
  robots: 'index, follow',
  openGraph: {
    title: 'Subex - Next-Generation Crypto Exchange',
    description: 'Trade cryptocurrencies with advanced tools and institutional-grade security.',
    type: 'website',
    locale: 'en_US',
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const locale = await getLocale()
  const messages = await getMessages()

  return (
    <html lang={locale}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className={`${inter.className} ${orbitron.variable} bg-white dark:bg-slate-900 text-gray-900 dark:text-white transition-colors duration-200`}>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>
            {children}
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}