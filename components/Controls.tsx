
import React, { useState, useMemo } from 'react';
import { Timeframe } from '../types';
import { MARKET_PAIRS, TIMEFRAMES } from '../constants';

interface ControlsProps {
  selectedPair: string;
  onPairChange: (pair: string) => void;
  selectedTimeframe: Timeframe;
  onTimeframeChange: (timeframe: Timeframe) => void;
}

type MarketType = 'forex' | 'crypto';

const Controls: React.FC<ControlsProps> = ({
  selectedPair,
  onPairChange,
  selectedTimeframe,
  onTimeframeChange,
}) => {
  const initialMarket = MARKET_PAIRS.find(p => p.value === selectedPair)?.type || 'forex';
  const [marketType, setMarketType] = useState<MarketType>(initialMarket);

  const availablePairs = useMemo(() => {
    return MARKET_PAIRS.filter(p => p.type === marketType);
  }, [marketType]);
  
  const handleMarketChange = (newMarket: MarketType) => {
      setMarketType(newMarket);
      const firstPairInMarket = MARKET_PAIRS.find(p => p.type === newMarket);
      if(firstPairInMarket) {
          onPairChange(firstPairInMarket.value);
      }
  }

  return (
    <div className="p-6 bg-card rounded-xl border border-border shadow-md space-y-6">
       <div className="flex items-center gap-4">
            <h3 className="text-sm font-medium text-muted-foreground">Market</h3>
            <div className="flex bg-background p-1 rounded-md border border-border">
                <button 
                    onClick={() => handleMarketChange('forex')}
                    className={`px-4 py-1 text-sm font-semibold rounded transition-colors duration-200 ${marketType === 'forex' ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-secondary/50'}`}
                >
                    Forex
                </button>
                 <button 
                    onClick={() => handleMarketChange('crypto')}
                    className={`px-4 py-1 text-sm font-semibold rounded transition-colors duration-200 ${marketType === 'crypto' ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-secondary/50'}`}
                >
                    Crypto
                </button>
            </div>
        </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="pair-selector" className="text-sm font-medium text-muted-foreground mb-2 block">
            {marketType === 'forex' ? 'Currency Pair' : 'Cryptocurrency'}
          </label>
          <select
            id="pair-selector"
            value={selectedPair}
            onChange={(e) => onPairChange(e.target.value)}
            className="w-full bg-background border border-border rounded-md px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {availablePairs.map((pair) => (
              <option key={pair.value} value={pair.value}>
                {pair.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground mb-2 block">
            Timeframe
          </label>
          <div className="flex flex-wrap gap-2">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf.value}
                onClick={() => onTimeframeChange(tf.value)}
                className={`px-4 py-2 text-sm font-semibold rounded-md transition-all duration-200 ${
                  selectedTimeframe === tf.value
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Controls;