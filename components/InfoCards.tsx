

import React from 'react';
import { TrendingUp, Sparkles, Zap } from 'lucide-react';

const InfoCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
  <div className="p-6 bg-card rounded-xl border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300">
    <div className="flex items-center gap-3 mb-3">
      {icon}
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
    </div>
    <p className="text-sm text-muted-foreground">{children}</p>
  </div>
);

const InfoCards = () => {
  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <InfoCard
        icon={<TrendingUp className="w-6 h-6 text-primary" />}
        title="AI-Powered Analysis"
      >
        Advanced machine learning algorithms analyze multiple indicators in real-time for maximum accuracy.
      </InfoCard>
      <InfoCard
        icon={<Sparkles className="w-6 h-6 text-warning" />}
        title="High Confidence Signals"
      >
        Receive signals with detailed reasoning, confidence scores, and clear entry/exit points.
      </InfoCard>
      <InfoCard
        icon={<Zap className="w-6 h-6 text-success" />}
        title="Real-Time Charts"
      >
        Integrated TradingView charts with technical indicators for complete market visualization.
      </InfoCard>
    </section>
  );
};

export default InfoCards;