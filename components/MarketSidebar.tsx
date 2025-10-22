import React from 'react';
import { MarketOpportunity, Timeframe } from '../types';
import { Telescope, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import { MARKET_PAIRS } from '../constants';

interface MarketSidebarProps {
    opportunities: MarketOpportunity[];
    isLoading: boolean;
    onSelect: (pair: string, timeframe: Timeframe) => void;
    onRefresh: () => void;
    timeframe: Timeframe;
}

const OpportunityCard: React.FC<{ op: MarketOpportunity, onSelect: (pair: string, timeframe: Timeframe) => void }> = ({ op, onSelect }) => {
    const isBuy = op.signal === 'BUY';
    const pairLabel = MARKET_PAIRS.find(p => p.value === op.pair)?.label || op.pair;

    return (
        <button 
            onClick={() => onSelect(op.pair, op.timeframe)}
            className="w-full text-left p-4 bg-background rounded-lg border border-border hover:border-primary/70 transition-colors duration-200"
        >
            <div className="flex justify-between items-center mb-2">
                <div className="font-bold text-sm text-foreground">{pairLabel}</div>
                <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${isBuy ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                    {isBuy ? <TrendingUp size={12}/> : <TrendingDown size={12}/>}
                    {op.signal}
                </div>
            </div>
            <p className="text-xs text-muted-foreground">{op.reason}</p>
            <p className="text-right text-xs text-primary mt-2">{op.timeframe} Chart</p>
        </button>
    );
};

const SkeletonLoader = () => (
    <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
            <div key={i} className="p-4 bg-background rounded-lg border border-border animate-pulse">
                <div className="flex justify-between items-center mb-2">
                    <div className="h-4 bg-secondary rounded w-1/3"></div>
                    <div className="h-5 bg-secondary rounded-full w-1/4"></div>
                </div>
                <div className="h-3 bg-secondary rounded w-full mb-2"></div>
                <div className="h-3 bg-secondary rounded w-3/4"></div>
            </div>
        ))}
    </div>
);

const MarketSidebar: React.FC<MarketSidebarProps> = ({ opportunities, isLoading, onSelect, onRefresh, timeframe }) => {
    return (
        <div className="bg-card rounded-xl border border-border shadow-lg p-6 space-y-4 h-full">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold flex items-center gap-2">
                    <Telescope className="text-primary" size={20}/>
                    <span>Opportunities ({timeframe})</span>
                </h3>
                <button onClick={onRefresh} disabled={isLoading} className="text-muted-foreground hover:text-primary disabled:opacity-50">
                    <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''}/>
                </button>
            </div>

            {isLoading ? (
                <SkeletonLoader />
            ) : opportunities.length > 0 ? (
                <div className="space-y-3">
                    {opportunities.map((op, index) => (
                        <OpportunityCard key={`${op.pair}-${index}`} op={op} onSelect={onSelect} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-8">
                    <p className="text-sm text-muted-foreground">No clear opportunities found on this timeframe.</p>
                </div>
            )}
        </div>
    );
};

export default MarketSidebar;