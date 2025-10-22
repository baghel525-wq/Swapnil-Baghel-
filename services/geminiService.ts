import { GoogleGenAI, Type } from "@google/genai";
import { AISignal, BacktestResult, Timeframe, MarketOpportunity } from '../types';
import { MARKET_PAIRS } from "../constants";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = "gemini-2.5-pro";

const signalSchema = {
  type: Type.OBJECT,
  properties: {
    signal: { type: Type.STRING, description: "The trading signal: 'BUY', 'SELL', or 'HOLD'.", enum: ['BUY', 'SELL', 'HOLD'] },
    confidence: { type: Type.NUMBER, description: "A confidence score for the signal, from 0 to 100." },
    intensity: { type: Type.STRING, description: "Expected market movement intensity: 'LOW', 'MEDIUM', 'HIGH'.", enum: ['LOW', 'MEDIUM', 'HIGH'] },
    entryPrice: { type: Type.NUMBER, description: "Suggested entry price for the trade." },
    stopLoss: { type: Type.NUMBER, description: "Suggested stop loss price to manage risk." },
    takeProfit: { type: Type.NUMBER, description: "Suggested take profit price." },
    reasoning: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of 3-5 key reasons for the signal." },
    marketCondition: { type: Type.STRING, description: "Brief description of the current market condition." },
    riskLevel: { type: Type.STRING, description: "Assessed risk level: 'LOW', 'MEDIUM', 'HIGH'.", enum: ['LOW', 'MEDIUM', 'HIGH'] },
    learningSummary: { type: Type.STRING, description: "A summary of what was learned from previous feedback and how the current analysis was adjusted. This should only be populated if feedback was provided and a correction was made." },
    entryConditions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of 2-3 specific, observable market conditions that should be met before entering the trade (e.g., 'Candle closes above 1.2500')." },
    tradeChecklist: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A 3-4 item checklist for the user to confirm before trading (e.g., 'Is Risk/Reward > 1.5?', 'Are there major news events scheduled?')." }
  },
  required: ['signal', 'confidence', 'intensity', 'entryPrice', 'stopLoss', 'takeProfit', 'reasoning', 'marketCondition', 'riskLevel', 'entryConditions', 'tradeChecklist'],
};

const backtestSchema = {
    type: Type.OBJECT,
    properties: {
        winRate: { type: Type.NUMBER, description: "The hypothetical win rate (0-100) of this strategy based on historical data." },
        profitFactor: { type: Type.NUMBER, description: "The ratio of gross profit to gross loss." },
        summary: { type: Type.STRING, description: "A brief summary of the backtest findings and the strategy's viability." }
    },
    required: ['winRate', 'profitFactor', 'summary']
};

const opportunitySchema = {
    type: Type.OBJECT,
    properties: {
        opportunities: {
            type: Type.ARRAY,
            description: "A list of the top 3-5 trading opportunities.",
            items: {
                type: Type.OBJECT,
                properties: {
                    pair: { type: Type.STRING, description: "The currency or crypto pair, e.g., 'EURUSD'." },
                    timeframe: { type: Type.STRING, description: "The timeframe for the opportunity, e.g., '4h'." },
                    signal: { type: Type.STRING, description: "The potential signal direction: 'BUY' or 'SELL'.", enum: ['BUY', 'SELL'] },
                    reason: { type: Type.STRING, description: "A very brief, one-sentence reason for the opportunity." }
                },
                required: ['pair', 'timeframe', 'signal', 'reason']
            }
        }
    },
    required: ['opportunities']
};


export const generateSignal = async (pair: string, timeframe: Timeframe, feedbackHistory?: string): Promise<AISignal> => {
  const marketType = MARKET_PAIRS.find(p => p.value === pair)?.type === 'crypto' ? 'cryptocurrency' : 'forex';
  const prompt = `
    Act as an expert, self-improving financial market analysis AI agent. You have 20 years of experience in both ${marketType} and forex markets.
    Your primary goal is to provide high-probability trading signals, complete with a disciplined trading plan, and to learn from user feedback to increase your accuracy over time.

    Your task is to provide a trading signal for ${pair} on the ${timeframe} timeframe.

    Analyze the current market conditions, considering key technical indicators (RSI, MACD, Moving Averages, Support/Resistance), price action, and market sentiment.
    
    ${feedbackHistory ? `
    **CRITICAL SELF-IMPROVEMENT STEP:** You MUST learn from past performance. A user has provided the following feedback on your recent signals: "${feedbackHistory}".
    1. Analyze this feedback deeply. Identify the potential flaws in your previous analysis that led to the "bad" rating.
    2. Adjust your analytical model and weighting of indicators for this new signal to avoid repeating mistakes.
    3. In the 'learningSummary' field, provide a concise, one-sentence summary of what you have learned and how you have adjusted your approach for THIS specific signal generation. For example: "Learned that RSI was over-weighted in volatile conditions; now placing more emphasis on support levels." If feedback is positive, you can omit this summary.
    ` : ''}

    Generate a comprehensive trading signal based on your analysis. Crucially, you must also provide:
    1.  **Entry Conditions:** A short list of observable events that should happen before entering the trade. This adds a layer of confirmation.
    2.  **Pre-Trade Checklist:** A generic but essential checklist to promote disciplined trading. This should include risk management and situational awareness points.

    Provide your output strictly in the specified JSON format. Do not include any other text.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: signalSchema,
        temperature: 0.7,
      },
    });

    const jsonString = response.text.trim();
    const signalData = JSON.parse(jsonString);
    return signalData as AISignal;

  } catch (error) {
    console.error("Error generating signal from Gemini API:", error);
    throw new Error("Failed to communicate with the AI model.");
  }
};


export const backtestSignal = async (signal: AISignal, pair: string, timeframe: Timeframe): Promise<BacktestResult> => {
    const prompt = `
        Act as a quantitative analyst. You are tasked with performing a hypothetical backtest of a trading strategy.
        
        Strategy Details:
        - Asset: ${pair}
        - Timeframe: ${timeframe}
        - Signal: ${signal.signal}
        - Entry Price: ~${signal.entryPrice.toFixed(5)}
        - Stop Loss: ${signal.stopLoss.toFixed(5)}
        - Take Profit: ${signal.takeProfit.toFixed(5)}
        - Core Reasoning: ${signal.reasoning.join(', ')}

        Instructions:
        1. Analyze historical price data for ${pair} over the last 3 months.
        2. Identify all instances where market conditions and indicators closely matched the Core Reasoning for the provided signal.
        3. For each instance, simulate the trade using the given entry, stop loss, and take profit levels.
        4. Calculate the hypothetical win rate and the profit factor (gross profit / gross loss).
        5. Provide a concise summary of the strategy's historical performance and viability.

        Provide your output strictly in the specified JSON format. Do not include any other text.
    `;

    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: backtestSchema,
                temperature: 0.5
            }
        });
        const jsonString = response.text.trim();
        return JSON.parse(jsonString) as BacktestResult;
    } catch (error) {
        console.error("Error backtesting signal with Gemini API:", error);
        throw new Error("Failed to perform backtest analysis.");
    }
};

export const scanMarketOpportunities = async (timeframe: Timeframe): Promise<MarketOpportunity[]> => {
    const pairsToScan = MARKET_PAIRS.map(p => p.value).join(', ');
    const prompt = `
        Act as a high-level market scanner AI. Your goal is to identify the most promising trading setups right now across multiple assets.
        
        The user is currently analyzing the market on the **${timeframe}** timeframe. Your task is to scan for opportunities on this SAME timeframe for OTHER assets.

        Scan the following markets: ${pairsToScan}.
        
        For each market, analyze the **${timeframe}** timeframe.
        Identify the top 3 to 5 most compelling, high-probability trading opportunities that are currently developing.
        These should be clear setups, such as breakouts, pullbacks to key levels, or strong trend continuations.

        For each opportunity you identify, provide a concise summary and ensure you return the correct timeframe ('${timeframe}').

        Provide your output strictly in the specified JSON format, with a root key "opportunities". Do not include any other text.
    `;

    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: opportunitySchema,
                temperature: 0.8
            }
        });
        const jsonString = response.text.trim();
        const data = JSON.parse(jsonString);
        return data.opportunities as MarketOpportunity[];
    } catch (error) {
        console.error("Error scanning market opportunities with Gemini API:", error);
        throw new Error("Failed to scan market opportunities.");
    }
};