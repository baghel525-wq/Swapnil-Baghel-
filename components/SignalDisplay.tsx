
import React, { useState } from 'react';
import { AISignal, Timeframe } from '../types';
import { TrendingUp, TrendingDown, AlertTriangle, ShieldCheck, Activity, BarChart2, ThumbsUp, ThumbsDown, History, BrainCircuit, LogIn, CheckSquare } from 'lucide-react';
import { MARKET_PAIRS } from '../constants';

interface SignalDisplayProps {
  signal: AISignal;
  pair: string;
  timeframe: Timeframe;
  onFeedback: (signalId: string, rating: 'good' | 'bad') => void;
  feedbackGiven?: 'good' | 'bad';
  onBacktest: () => void;
  isBacktesting: boolean;
}

const ConfidenceGauge: React.FC<{ confidence: number }> = ({ confidence }) => {
    const circumference = 2 * Math.PI * 45;
    const offset = circumference - (confidence / 100) * circumference;
    const strokeColor = confidence > 75 ? 'stroke-success' : confidence > 50 ? 'stroke-warning' : 'stroke-danger';

    return (
        <div className="relative w-40 h-40">
            <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle
                    className="stroke-current text-secondary"
                    strokeWidth="10"
                    cx="50"
                    cy="50"
                    r="45"
                    fill="transparent"
                />
                <circle
                    className={`stroke-current ${strokeColor} transform -rotate-90 origin-center`}
                    strokeWidth="10"
                    strokeLinecap="round"
                    cx="50"
                    cy="50"
                    r="45"
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
                />
            </svg>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                <p className="text-3xl font-bold text-foreground">{confidence.toFixed(0)}%</p>
                <p className="text-xs text-muted-foreground">Confidence</p>
            </div>
        </div>
    );
};

type ActiveTab = 'signal' | 'analysis' | 'plan';

const TabButton: React.FC<{ title: string; isActive: boolean; onClick: () => void; }> = ({ title, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 -mb-px text-sm font-semibold transition-colors duration-200 focus:outline-none ${
            isActive
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground border-b-2 border-transparent'
        }`}
    >
        {title}
    </button>
);

const SignalDisplay: React.FC<SignalDisplayProps> = ({ signal, pair, timeframe, onFeedback, feedbackGiven, onBacktest, isBacktesting }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('signal');
  const isBuy = signal.signal === 'BUY';
  const isSell = signal.signal === 'SELL';
  const pairLabel = MARKET_PAIRS.find(p => p.value === pair)?.label || pair;
  const pricePrecision = MARKET_PAIRS.find(p => p.value === pair)?.type === 'forex' ? 5 : 2;


  const getIntensityColor = (intensity: string) => {
    switch (intensity) {
      case 'HIGH': return 'text-danger';
      case 'MEDIUM': return 'text-warning';
      case 'LOW': return 'text-success';
      default: return 'text-muted-foreground';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'HIGH': return 'border-danger/50 bg-danger/10 text-danger';
      case 'MEDIUM': return 'border-warning/50 bg-warning/10 text-warning';
      case 'LOW': return 'border-success/50 bg-success/10 text-success';
      default: return 'border-muted-foreground/50';
    }
  };

  const handleFeedback = (rating: 'good' | 'bad') => {
    if (signal.id) {
        onFeedback(signal.id, rating);
    }
  }

  const renderTabContent = () => {
    switch(activeTab) {
        case 'signal':
            return (
                <div className="space-y-6">
                    {/* Confidence */}
                    <div className="flex justify-center items-center py-4">
                        <ConfidenceGauge confidence={signal.confidence} />
                    </div>
                    
                    {/* Price Levels */}
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Entry Price</span>
                            <span className="font-mono font-semibold text-foreground">{signal.entryPrice.toFixed(pricePrecision)}</span>
                        </div>
                         <div className="flex justify-between items-center">
                            <span className="text-muted-foreground text-success">Take Profit</span>
                            <span className="font-mono font-semibold text-success">{signal.takeProfit.toFixed(pricePrecision)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-muted-foreground text-danger">Stop Loss</span>
                            <span className="font-mono font-semibold text-danger">{signal.stopLoss.toFixed(pricePrecision)}</span>
                        </div>
                    </div>
                    
                    {/* Info Tags */}
                    <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className={`flex items-center justify-center gap-2 p-2 rounded-md border ${getRiskColor(signal.riskLevel)}`}>
                            <AlertTriangle size={14} /> <span>{signal.riskLevel} RISK</span>
                        </div>
                        <div className={`flex items-center justify-center gap-2 p-2 rounded-md bg-secondary/30 border border-border ${getIntensityColor(signal.intensity)}`}>
                            <Activity size={14} /> <span>{signal.intensity} INTENSITY</span>
                        </div>
                         <div className="col-span-2 flex items-center justify-center gap-2 p-2 rounded-md bg-secondary/30 border border-border">
                            <BarChart2 size={14} /> <span>{signal.marketCondition}</span>
                        </div>
                    </div>
                </div>
            );
        case 'analysis':
            return (
                <div className="space-y-6">
                     {/* Reasoning */}
                    <div>
                        <h3 className="text-md font-semibold mb-2 flex items-center gap-2"><ShieldCheck size={18} className="text-primary"/>AI Reasoning</h3>
                        <ul className="space-y-2 list-disc list-inside text-sm text-muted-foreground">
                            {signal.reasoning.map((reason, index) => (
                                <li key={index}>{reason}</li>
                            ))}
                        </ul>
                    </div>
                    
                    {/* AI Learning Summary */}
                    {signal.learningSummary && (
                         <div>
                            <h3 className="text-md font-semibold mb-2 flex items-center gap-2"><BrainCircuit size={18} className="text-warning"/>AI Self-Correction</h3>
                            <p className="text-sm text-muted-foreground bg-background p-3 rounded-md border border-border/50">{signal.learningSummary}</p>
                        </div>
                    )}
                </div>
            );
        case 'plan':
            return (
                <div className="space-y-6">
                    {/* Entry Conditions */}
                    <div>
                        <h3 className="text-md font-semibold mb-2 flex items-center gap-2"><LogIn size={18} className="text-primary"/>Entry Conditions</h3>
                        <ul className="space-y-2 list-disc list-inside text-sm text-muted-foreground">
                            {signal.entryConditions.map((condition, index) => (
                                <li key={index}>{condition}</li>
                            ))}
                        </ul>
                    </div>
                    
                    {/* Pre-Trade Checklist */}
                    <div>
                        <h3 className="text-md font-semibold mb-2 flex items-center gap-2"><CheckSquare size={18} className="text-primary"/>Pre-Trade Checklist</h3>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            {signal.tradeChecklist.map((item, index) => (
                                <li key={index} className="flex items-center gap-2">
                                    <div className="w-4 h-4 rounded border border-border flex-shrink-0"></div>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            );
        default: return null;
    }
  }


  return (
    <div className="bg-card rounded-xl border border-border shadow-lg p-6 h-full flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center pb-4">
            <div>
                <h2 className="text-2xl font-bold">{pairLabel}</h2>
                <p className="text-sm text-muted-foreground">{timeframe} Timeframe</p>
            </div>
            <div className={`px-4 py-2 rounded-full font-semibold text-lg flex items-center gap-2 ${isBuy ? 'bg-success/10 text-success' : isSell ? 'bg-danger/10 text-danger' : 'bg-secondary text-foreground'}`}>
                {isBuy && <TrendingUp size={20} />}
                {isSell && <TrendingDown size={20} />}
                {signal.signal}
            </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-border">
            <TabButton title="Signal" isActive={activeTab === 'signal'} onClick={() => setActiveTab('signal')} />
            <TabButton title="Analysis" isActive={activeTab === 'analysis'} onClick={() => setActiveTab('analysis')} />
            <TabButton title="Trade Plan" isActive={activeTab === 'plan'} onClick={() => setActiveTab('plan')} />
        </div>

        {/* Tab Content */}
        <div className="py-6 flex-grow overflow-y-auto">
            {renderTabContent()}
        </div>

        {/* Actions & Feedback */}
        <div className="mt-auto pt-6 border-t border-border space-y-4">
             <button
                onClick={onBacktest}
                disabled={isBacktesting}
                className="w-full flex items-center justify-center px-4 py-2 bg-secondary text-secondary-foreground font-semibold rounded-md hover:bg-secondary/80 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                <History className={`w-4 h-4 mr-2 ${isBacktesting ? 'animate-spin' : ''}`} />
                {isBacktesting ? 'Analyzing History...' : 'Backtest Strategy'}
            </button>
            <div className="text-center">
                 <p className="text-xs text-muted-foreground mb-2">Was this signal helpful?</p>
                 <div className="flex justify-center gap-3">
                     <button onClick={() => handleFeedback('good')} disabled={!!feedbackGiven} className={`p-2 rounded-full transition-colors ${feedbackGiven === 'good' ? 'bg-success/20 text-success' : 'hover:bg-success/10'}`}>
                         <ThumbsUp size={16} />
                     </button>
                     <button onClick={() => handleFeedback('bad')} disabled={!!feedbackGiven} className={`p-2 rounded-full transition-colors ${feedbackGiven === 'bad' ? 'bg-danger/20 text-danger' : 'hover:bg-danger/10'}`}>
                         <ThumbsDown size={16} />
                     </button>
                 </div>
            </div>
        </div>
    </div>
  );
};

export default SignalDisplay;