
import React from 'react';
import { X, Lightbulb, BarChart2, CheckCircle, ThumbsUp } from 'lucide-react';

interface HelpGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

const HelpGuide: React.FC<HelpGuideProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const GuideSection: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="flex items-start gap-4">
      <div className="mt-1 flex-shrink-0 text-primary">{icon}</div>
      <div>
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{children}</p>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="bg-card rounded-xl border border-border shadow-2xl p-6 w-full max-w-2xl space-y-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-card-foreground">How To Use</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={24} />
            <span className="sr-only">Close guide</span>
          </button>
        </div>

        <div className="space-y-6">
          <GuideSection icon={<Lightbulb size={24} />} title="Generating a Signal">
            Use the controls at the top to select a market (Forex/Crypto), a currency pair, and a timeframe.
            Click the 'New' button to have the AI perform a real-time analysis and generate a fresh trading signal.
          </GuideSection>

          <GuideSection icon={<BarChart2 size={24} />} title="Understanding the Analysis">
            The signal display is split into three tabs: <strong>Signal</strong> shows the core details like entry/exit prices, <strong>Analysis</strong> provides the AI's reasoning, and <strong>Trade Plan</strong> gives you actionable steps for a disciplined trade.
          </GuideSection>

          <GuideSection icon={<CheckCircle size={24} />} title="Using the Charts">
            The TradingView chart is synchronized with your selected pair and timeframe. Use it to visualize the AI's signal, check price action, and perform your own analysis before making any decision.
          </GuideSection>
          
          <GuideSection icon={<ThumbsUp size={24} />} title="The Importance of Feedback">
            Your feedback is crucial! By rating each signal as 'good' or 'bad', you teach the AI what works. This self-correction mechanism helps the AI adapt and improve its accuracy over time, leading to better signals for everyone.
          </GuideSection>
        </div>

        <div className="text-center pt-4">
            <button 
                onClick={onClose} 
                className="px-6 py-2 bg-primary text-primary-foreground font-semibold rounded-md hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-primary"
            >
                Got it!
            </button>
        </div>

      </div>
    </div>
  );
};

export default HelpGuide;
