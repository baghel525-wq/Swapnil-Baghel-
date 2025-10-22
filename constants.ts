import { Timeframe } from './types';

export interface MarketPair {
  value: string;
  label: string;
  type: 'forex' | 'crypto';
}

export const MARKET_PAIRS: MarketPair[] = [
  // Forex Majors
  { value: 'EURUSD', label: 'EUR/USD', type: 'forex' },
  { value: 'GBPUSD', label: 'GBP/USD', type: 'forex' },
  { value: 'USDJPY', label: 'USD/JPY', type: 'forex' },
  { value: 'USDCAD', label: 'USD/CAD', type: 'forex' },
  { value: 'AUDUSD', label: 'AUD/USD', type: 'forex' },
  { value: 'NZDUSD', label: 'NZD/USD', type: 'forex' },
  { value: 'USDCHF', label: 'USD/CHF', type: 'forex' },
  
  // Forex Minors/Exotics
  { value: 'EURJPY', label: 'EUR/JPY', type: 'forex' },
  { value: 'GBPJPY', label: 'GBP/JPY', type: 'forex' },
  { value: 'EURGBP', label: 'EUR/GBP', type: 'forex' },
  { value: 'AUDJPY', label: 'AUD/JPY', type: 'forex' },
  { value: 'CADJPY', label: 'CAD/JPY', type: 'forex' },
  { value: 'CHFJPY', label: 'CHF/JPY', type: 'forex' },
  { value: 'EURCAD', label: 'EUR/CAD', type: 'forex' },
  { value: 'GBPAUD', label: 'GBP/AUD', type: 'forex' },
  { value: 'USDMXN', label: 'USD/MXN', type: 'forex' },

  // Commodities
  { value: 'XAUUSD', label: 'GOLD/USD', type: 'forex' },
  { value: 'XAGUSD', label: 'SILVER/USD', type: 'forex' },
  { value: 'WTICOUSD', label: 'WTI Oil/USD', type: 'forex' },

  // Crypto
  { value: 'BTCUSD', label: 'BTC/USD', type: 'crypto' },
  { value: 'ETHUSD', label: 'ETH/USD', type: 'crypto' },
  { value: 'SOLUSD', label: 'SOL/USD', type: 'crypto' },
  { value: 'XRPUSD', label: 'XRP/USD', type: 'crypto' },
  { value: 'DOGEUSD', label: 'DOGE/USD', type: 'crypto' },
  { value: 'ADAUSD', label: 'ADA/USD', type: 'crypto' },
  { value: 'AVAXUSD', label: 'AVAX/USD', type: 'crypto' },
  { value: 'LINKUSD', label: 'LINK/USD', type: 'crypto' },
  { value: 'MATICUSD', label: 'MATIC/USD', type: 'crypto' },
];

export const TIMEFRAMES: { value: Timeframe; label: string }[] = [
  { value: '1m', label: '1m' },
  { value: '5m', label: '5m' },
  { value: '15m', label: '15m' },
  { value: '30m', label: '30m' },
  { value: '1h', label: '1h' },
  { value: '4h', label: '4h' },
  { value: '1D', label: '1D' },
  { value: '1W', label: '1W' },
];