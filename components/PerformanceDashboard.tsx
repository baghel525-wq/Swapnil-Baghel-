import React from 'react';
import { Percent, TrendingUp, Sparkles } from 'lucide-react';

interface PerformanceDashboardProps {
  feedback: Record<string, 'good' | 'bad'>;
}

const DashboardCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode; value: string; }> = ({ icon, title, children, value }) => (
  <div className="p-6 bg-card rounded-xl border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300">
    <div className="flex items-center justify-between mb-3">
      <h3 className="text-md font-semibold text-muted-foreground">{title}</h3>
      {icon}
    </div>
    <p className="text-3xl font-bold text-foreground mb-2">{value}</p>
    <p className="text-xs text-muted-foreground">{children}</p>
  </div>
);

const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({ feedback }) => {
    const totalSignals = Object.keys(feedback).length;
    const goodSignals = Object.values(feedback).filter(f => f === 'good').length;
    const accuracy = totalSignals > 0 ? (goodSignals / totalSignals) * 100 : 0;

    let learningStatus: string;
    let learningDescription: string;
    if (totalSignals === 0) {
        learningStatus = "Awaiting Feedback";
        learningDescription = "Rate signals to start training the AI.";
    } else if (totalSignals < 5) {
        learningStatus = "Calibrating";
        learningDescription = `The AI is calibrating based on your first ${totalSignals} pieces of feedback.`;
    } else {
        learningStatus = "Actively Learning";
        learningDescription = `Continuously improving with ${totalSignals} signals reviewed.`;
    }

    return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <DashboardCard
        icon={<Percent className="w-6 h-6 text-primary" />}
        title="Signal Accuracy"
        value={`${accuracy.toFixed(0)}%`}
      >
        Based on {goodSignals} of {totalSignals} signals you rated as 'good'.
      </DashboardCard>
      <DashboardCard
        icon={<TrendingUp className="w-6 h-6 text-success" />}
        title="Signals Reviewed"
        value={totalSignals.toString()}
      >
        Your feedback is crucial for improving future signal quality.
      </DashboardCard>
      <DashboardCard
        icon={<Sparkles className="w-6 h-6 text-warning" />}
        title="AI Learning Status"
        value={learningStatus}
      >
        {learningDescription}
      </DashboardCard>
    </section>
  );
};

export default PerformanceDashboard;
