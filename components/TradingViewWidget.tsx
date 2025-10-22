import React, { useEffect, useRef, memo } from 'react';
import { Timeframe } from '../types';
import { MARKET_PAIRS } from '../constants';

interface TradingViewWidgetProps {
  symbol: string;
  interval: Timeframe;
  theme: 'light' | 'dark';
}

const intervalMap: { [key in Timeframe]: string } = {
    '1m': '1',
    '5m': '5',
    '15m': '15',
    '30m': '30',
    '1h': '60',
    '4h': '240',
    '1D': 'D',
    '1W': 'W',
};

const TradingViewWidget: React.FC<TradingViewWidgetProps> = ({ symbol, interval, theme }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<any>(null);

  useEffect(() => {
    const createWidget = () => {
      if (containerRef.current && 'TradingView' in window && (window as any).TradingView) {
        // Clear any existing widget
        containerRef.current.innerHTML = '';

        const marketType = MARKET_PAIRS.find(p => p.value === symbol)?.type || 'forex';
        const exchange = marketType === 'crypto' ? 'COINBASE' : 'OANDA';

        const widgetOptions = {
          autosize: true,
          symbol: `${exchange}:${symbol}`,
          interval: intervalMap[interval],
          timezone: "Etc/UTC",
          theme: theme,
          style: "1",
          locale: "en",
          toolbar_bg: "#f1f3f6",
          enable_publishing: false,
          hide_side_toolbar: false,
          allow_symbol_change: false,
          container_id: containerRef.current.id,
          withdateranges: true,
          studies: [
            "RSI@tv-basicstudies",
            "MACD@tv-basicstudies",
            "MovingAverage@tv-basicstudies"
          ]
        };

        widgetRef.current = new (window as any).TradingView.widget(widgetOptions);
      }
    };
    
    if ((window as any).TradingView) {
        createWidget();
    } else {
        const script = document.querySelector('script[src="https://s3.tradingview.com/tv.js"]');
        script?.addEventListener('load', createWidget);
    }

    return () => {
      // Cleanup logic if needed, but TradingView handles its own lifecycle within the container
    };
  }, [symbol, interval, theme]);

  // Assign a unique ID to the container for the widget to target
  const containerId = `tradingview_widget_${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="tradingview-widget-container h-full w-full bg-card rounded-xl border border-border shadow-md overflow-hidden">
      <div id={containerId} ref={containerRef} className="h-full w-full" />
    </div>
  );
};

export default memo(TradingViewWidget);