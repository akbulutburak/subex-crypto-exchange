# Crypto Logos Constants

This module provides centralized crypto logo URLs and utility functions for consistent usage across the SubEx platform.

## Usage

### Import Functions

```typescript
import { 
  getCryptoLogo, 
  hasCryptoLogo, 
  getAvailableCryptoSymbols,
  CRYPTO_LOGOS 
} from '@/lib/constants/crypto-logos'
```

### Examples

#### Basic Usage
```typescript
// Get logo URL for a crypto symbol
const bitcoinLogo = getCryptoLogo('BTC')
// Returns: 'https://cryptologos.cc/logos/bitcoin-btc-logo.png'

// Check if logo exists
if (hasCryptoLogo('BTC')) {
  // Logo exists, safe to use
}

// Fallback handling is built-in
const unknownLogo = getCryptoLogo('UNKNOWN')
// Returns: '🪙' (fallback emoji)
```

#### In React Components
```typescript
// Portfolio/Markets display
<div className="w-10 h-10 rounded-full overflow-hidden">
  {hasCryptoLogo(symbol) ? (
    <img
      src={getCryptoLogo(symbol)}
      alt={symbol}
      className="w-full h-full object-cover"
      onError={(e) => {
        // Fallback to text/emoji if image fails to load
        e.currentTarget.style.display = 'none'
        const nextSibling = e.currentTarget.nextElementSibling
        if (nextSibling) nextSibling.style.display = 'block'
      }}
    />
  ) : (
    <span className="text-lg">{symbol.slice(0, 2)}</span>
  )}
  <span className="hidden text-lg">🪙</span>
</div>
```

## Available Cryptocurrencies

Currently supported logos:
- BTC (Bitcoin)
- ETH (Ethereum)
- USDT (Tether)
- BNB (Binance Coin)
- XRP (Ripple)
- ADA (Cardano)
- DOGE (Dogecoin)
- SOL (Solana)
- MATIC (Polygon)
- AVAX (Avalanche)
- DOT (Polkadot)
- LINK (Chainlink)
- UNI (Uniswap)
- LTC (Litecoin)
- BCH (Bitcoin Cash)
- ATOM (Cosmos)

## Adding New Logos

To add a new cryptocurrency logo:

1. Add the logo URL to the `CRYPTO_LOGOS` object in `crypto-logos.ts`
2. Use the format: `SYMBOL: 'https://cryptologos.cc/logos/name-symbol-logo.png'`
3. The symbol should be uppercase

## Benefits

- **Consistency**: All crypto logos are centralized and consistent
- **Maintainability**: Easy to update logos in one place
- **Performance**: Optimized URL structure for fast loading
- **Fallback**: Graceful degradation with emoji fallback
- **Type Safety**: TypeScript support with proper typing