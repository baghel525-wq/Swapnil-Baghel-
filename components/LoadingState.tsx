
import React from 'react';
import { Sparkles } from 'lucide-react';

const LoadingState = () => {
  return (
    <div className="flex flex-col items-center justify-center p-12 bg-card rounded-lg border border-border min-h-[400px]">
      <div className="relative flex items-center justify-center">
        <div className="absolute w-24 h-24 rounded-full border-2 border-primary/50 animate-ping"></div>
        <Sparkles className="w-16 h-16 text-primary animate-pulse" />
      </div>
      <p className="text-foreground mt-6 text-lg font-semibold">Generating AI Signal...</p>
      <p className="text-muted-foreground mt-2 text-sm">Analyzing market data. Please wait.</p>
    </div>
  );
};

export default LoadingState;
