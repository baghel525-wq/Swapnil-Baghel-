
export type Timeframe = '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1D' | '1W';

export type SignalType = 'BUY' | 'SELL' | 'HOLD';
export type Intensity = 'LOW' | 'MEDIUM' | 'HIGH';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface AISignal {
  id?: string; // Unique ID for feedback tracking
  signal: SignalType;
  confidence: number;
  intensity: Intensity;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  reasoning: string[];
  marketCondition: string;
  riskLevel: RiskLevel;
  learningSummary?: string; // AI's reflection on past feedback
  entryConditions: string[]; // Specific conditions to watch for before entering a trade
  tradeChecklist: string[]; // A checklist for disciplined trading
}

export interface BacktestResult {
    winRate: number;
    profitFactor: number;
    summary: string;
}

export interface MarketOpportunity {
    pair: string;
    timeframe: Timeframe;
    signal: 'BUY' | 'SELL';
    reason: string;
}

export interface User {
  id: string;
  email: string;
  username?: string;
  createdAt: string;
}
