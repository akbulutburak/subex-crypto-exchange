/**
 * Crypto logos mapping - real logo URLs for consistent usage across the project
 * 
 * This centralized constants file ensures all crypto logos are consistent
 * throughout the application and can be easily maintained in one place.
 */

export const CRYPTO_LOGOS: Record<string, string> = {
  BTC: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
  ETH: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png', 
  USDT: 'https://assets.coingecko.com/coins/images/325/large/Tether.png',
  BNB: 'https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png',
  XRP: 'https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png',
  ADA: 'https://assets.coingecko.com/coins/images/975/large/cardano.png',
  DOGE: 'https://assets.coingecko.com/coins/images/5/large/dogecoin.png',
  SOL: 'https://assets.coingecko.com/coins/images/4128/large/solana.png',
  // Add more crypto logos as needed
  MATIC: 'https://assets.coingecko.com/coins/images/4713/large/matic-token-icon.png',
  AVAX: 'https://assets.coingecko.com/coins/images/12559/large/Avalanche_Circle_RedWhite_Trans.png',
  DOT: 'https://assets.coingecko.com/coins/images/12171/large/polkadot.png',
  LINK: 'https://assets.coingecko.com/coins/images/877/large/chainlink-new-logo.png',
  UNI: 'https://assets.coingecko.com/coins/images/12504/large/uniswap-uni.png',
  LTC: 'https://assets.coingecko.com/coins/images/2/large/litecoin.png',
  BCH: 'https://assets.coingecko.com/coins/images/780/large/bitcoin-cash-circle.png',
  ATOM: 'https://assets.coingecko.com/coins/images/1481/large/cosmos_hub.png',
}

/**
 * Get crypto logo URL by symbol
 * Returns a fallback emoji if logo not found
 */
export const getCryptoLogo = (symbol: string): string => {
  return CRYPTO_LOGOS[symbol.toUpperCase()] || '🪙'
}

/**
 * Check if a crypto logo exists for the given symbol
 */
export const hasCryptoLogo = (symbol: string): boolean => {
  return symbol.toUpperCase() in CRYPTO_LOGOS
}

/**
 * Get all available crypto symbols that have logos
 */
export const getAvailableCryptoSymbols = (): string[] => {
  return Object.keys(CRYPTO_LOGOS)
}