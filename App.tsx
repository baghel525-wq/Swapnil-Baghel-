
import React, { useState, useEffect, useCallback } from 'react';
import { Timeframe, AISignal, BacktestResult, MarketOpportunity, User } from './types';
import { generateSignal, backtestSignal, scanMarketOpportunities } from './services/geminiService';
import { getCurrentUser, logout, initializeCreatorSession, updateUser, deleteUser } from './services/authService';
import Header from './components/Header';
import Controls from './components/Controls';
import SignalDisplay from './components/SignalDisplay';
import PerformanceDashboard from './components/PerformanceDashboard';
import TradingViewWidget from './components/TradingViewWidget';
import LoadingState from './components/LoadingState';
import MarketSidebar from './components/MarketSidebar';
import Auth from './components/Auth';
import AdminDashboard from './components/AdminDashboard';
import HelpGuide from './components/HelpGuide';
import UserProfile from './components/UserProfile';
import { X, CheckCircle, TrendingUp } from 'lucide-react';

const getFeedbackKey = (userId: string) => `aiSignalFeedback_${userId}`;

type Theme = 'light' | 'dark';

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [viewingAdmin, setViewingAdmin] = useState(false);
  const [viewingProfile, setViewingProfile] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => {
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme) {
      return storedTheme as Theme;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [selectedPair, setSelectedPair] = useState('EURUSD');
  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('1h');
  const [signal, setSignal] = useState<AISignal | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [feedback, setFeedback] = useState<Record<string, 'good' | 'bad'>>({});
  const [isBacktesting, setIsBacktesting] = useState(false);
  const [backtestResult, setBacktestResult] = useState<BacktestResult | null>(null);
  const [isBacktestModalOpen, setIsBacktestModalOpen] = useState(false);
  const [backtestError, setBacktestError] = useState<string | null>(null);
  const [opportunities, setOpportunities] = useState<MarketOpportunity[]>([]);
  const [isOpportunitiesLoading, setIsOpportunitiesLoading] = useState(true);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
        metaThemeColor.setAttribute('content', theme === 'dark' ? '#1E293B' : '#FFFFFF');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    let user = getCurrentUser();
    if (!user) {
      user = initializeCreatorSession();
    }
    setCurrentUser(user);
    setAuthChecked(true);
  }, []);

  useEffect(() => {
    if (currentUser) {
      const storedFeedback = localStorage.getItem(getFeedbackKey(currentUser.id));
      if (storedFeedback) {
          setFeedback(JSON.parse(storedFeedback));
      } else {
        setFeedback({});
      }
    }
  }, [currentUser]);

  const handleLogout = () => {
    logout();
    setCurrentUser(null);
    setViewingAdmin(false);
    setViewingProfile(false);
  };

  const fetchMarketOpportunities = useCallback(async () => {
    setIsOpportunitiesLoading(true);
    try {
        const result = await scanMarketOpportunities(selectedTimeframe);
        setOpportunities(result.filter(op => op.pair !== selectedPair));
    } catch (err) {
        console.error("Failed to fetch market opportunities", err);
    } finally {
        setIsOpportunitiesLoading(false);
    }
  }, [selectedTimeframe, selectedPair]);

  const handleGenerateSignal = useCallback(async (isRefresh: boolean = false) => {
    if (!currentUser) return;
    if (isRefresh) setIsRefreshing(true);
    else setIsLoading(true);
    setError(null);
    setBacktestResult(null);
    try {
      const feedbackHistory = Object.entries(feedback)
          .map(([key, value]) => `Signal ${key} was rated ${value}.`)
          .join(' ');
      
      const result = await generateSignal(selectedPair, selectedTimeframe, feedbackHistory);
      setSignal({ ...result, id: new Date().toISOString() });
    } catch (err) {
      console.error(err);
      setError('Failed to generate AI signal. The model may be overloaded. Please try again later.');
      setSignal(null);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedPair, selectedTimeframe, feedback, currentUser]);
  
  useEffect(() => {
    if(currentUser && !viewingAdmin && !viewingProfile) {
      setIsLoading(true);
      fetchMarketOpportunities();
      handleGenerateSignal(false);
    }
  }, [currentUser, viewingAdmin, viewingProfile, selectedPair, selectedTimeframe, handleGenerateSignal, fetchMarketOpportunities]);


  useEffect(() => {
    let intervalId: number | null = null;
    if (autoRefresh && currentUser && !viewingAdmin && !viewingProfile) {
      intervalId = setInterval(() => handleGenerateSignal(true), getRefreshInterval(selectedTimeframe));
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [autoRefresh, selectedTimeframe, handleGenerateSignal, currentUser, viewingAdmin, viewingProfile]);

  const handleFeedback = (signalId: string, rating: 'good' | 'bad') => {
      if (!currentUser) return;
      const updatedFeedback = { ...feedback, [signalId]: rating };
      setFeedback(updatedFeedback);
      localStorage.setItem(getFeedbackKey(currentUser.id), JSON.stringify(updatedFeedback));
  };

  const handleBacktest = async () => {
      if (!signal) return;
      setIsBacktesting(true);
      setBacktestError(null);
      setBacktestResult(null);
      try {
          const result = await backtestSignal(signal, selectedPair, selectedTimeframe);
          setBacktestResult(result);
      } catch (err) {
          setBacktestError("Failed to perform backtest. Please try again.");
      } finally {
          setIsBacktesting(false);
          setIsBacktestModalOpen(true);
      }
  }

  const handleUpdateUser = async (updates: Partial<User>): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) return { success: false, error: 'Not logged in.' };
    const { user: updatedUser, error } = updateUser(currentUser.id, updates);
    if (updatedUser) {
        setCurrentUser(updatedUser);
        return { success: true };
    }
    return { success: false, error: error || 'An unknown error occurred.' };
  };

  const handleDeleteAccount = () => {
      if (!currentUser) return;
      deleteUser(currentUser.id);
      handleLogout(); // This will clear session and set currentUser to null
  };
  
  const getRefreshInterval = (timeframe: Timeframe): number => {
    const intervals: Record<Timeframe, number> = {
      '1m': 60 * 1000, '5m': 5 * 60 * 1000, '15m': 15 * 60 * 1000,
      '30m': 30 * 60 * 1000, '1h': 60 * 60 * 1000, '4h': 4 * 60 * 60 * 1000,
      '1D': 24 * 60 * 60 * 1000, '1W': 7 * 24 * 60 * 60 * 1000,
    };
    return intervals[timeframe] || intervals['1h'];
  };

  const handleSelectOpportunity = (pair: string, timeframe: Timeframe) => {
    setSelectedPair(pair);
    setSelectedTimeframe(timeframe);
  }

  const BacktestModal = () => (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setIsBacktestModalOpen(false)}>
        <div className="bg-card rounded-xl border border-border shadow-2xl p-6 w-full max-w-lg space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-card-foreground">Backtest Results</h2>
                <button onClick={() => setIsBacktestModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                    <X size={20} />
                </button>
            </div>
            {backtestError ? (
                <p className="text-danger text-center py-4">{backtestError}</p>
            ) : backtestResult ? (
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-center">
                        <div className="bg-background p-4 rounded-lg">
                            <p className="text-sm text-muted-foreground">Win Rate</p>
                            <p className="text-3xl font-bold text-success flex items-center justify-center gap-1"><CheckCircle size={24}/>{backtestResult.winRate.toFixed(1)}%</p>
                        </div>
                        <div className="bg-background p-4 rounded-lg">
                             <p className="text-sm text-muted-foreground">Profit Factor</p>
                            <p className="text-3xl font-bold text-primary flex items-center justify-center gap-1"><TrendingUp size={24}/>{backtestResult.profitFactor.toFixed(2)}</p>
                        </div>
                    </div>
                    <div>
                        <h3 className="font-semibold mb-2">AI Summary</h3>
                        <p className="text-sm text-muted-foreground bg-background p-3 rounded-lg border border-border">{backtestResult.summary}</p>
                    </div>
                </div>
            ) : (
                 <div className="flex items-center justify-center p-8">
                     <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
            )}
        </div>
    </div>
  );

  if (!authChecked) {
    return <div className="min-h-screen bg-background" />;
  }

  if (!currentUser) {
    return <Auth onLogin={setCurrentUser} />;
  }
  
  const isCreator = currentUser.email === 'baghel525@gmail.com';
  
  const handleToggleProfile = () => {
    if (viewingProfile) {
        setViewingProfile(false);
    } else {
        setViewingProfile(true);
        setViewingAdmin(false);
    }
  }

  const handleToggleAdmin = () => {
    if (viewingAdmin) {
        setViewingAdmin(false);
    } else {
        setViewingAdmin(true);
        setViewingProfile(false);
    }
  }


  return (
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-6 lg:p-8">
      {isBacktestModalOpen && <BacktestModal />}
      <HelpGuide isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
      <div className="max-w-screen-2xl mx-auto space-y-8">
        <Header 
          autoRefresh={autoRefresh}
          onAutoRefreshChange={setAutoRefresh}
          onGenerateSignal={() => handleGenerateSignal(true)}
          isGenerating={isLoading || isRefreshing}
          timeframe={selectedTimeframe}
          user={currentUser}
          onLogout={handleLogout}
          isCreator={isCreator}
          onToggleAdmin={handleToggleAdmin}
          isAdminView={viewingAdmin}
          currentTheme={theme}
          onToggleTheme={toggleTheme}
          onOpenHelp={() => setIsHelpOpen(true)}
          onToggleProfile={handleToggleProfile}
          isProfileView={viewingProfile}
        />
        
        {viewingAdmin && isCreator ? (
            <AdminDashboard />
        ) : viewingProfile ? (
            <UserProfile user={currentUser} onUpdate={handleUpdateUser} onDelete={handleDeleteAccount} />
        ) : (
            <>
                <Controls
                  selectedPair={selectedPair}
                  onPairChange={setSelectedPair}
                  selectedTimeframe={selectedTimeframe}
                  onTimeframeChange={setSelectedTimeframe}
                />

                <main className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                  <div className="lg:col-span-3">
                    {isLoading ? (
                      <LoadingState />
                    ) : error ? (
                      <div className="flex items-center justify-center p-12 bg-card rounded-lg border border-destructive/50 text-center">
                        <p className="text-danger">{error}</p>
                      </div>
                    ) : signal ? (
                      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                        <div className="xl:col-span-1">
                          <SignalDisplay 
                              signal={signal} 
                              pair={selectedPair} 
                              timeframe={selectedTimeframe} 
                              onFeedback={handleFeedback}
                              feedbackGiven={signal.id ? feedback[signal.id] : undefined}
                              onBacktest={handleBacktest}
                              isBacktesting={isBacktesting}
                          />
                        </div>
                        <div className="xl:col-span-2 min-h-[400px] sm:min-h-[600px]">
                          <TradingViewWidget symbol={selectedPair} interval={selectedTimeframe} theme={theme} />
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center p-12 bg-card rounded-lg border border-border text-center">
                        <p className="text-muted-foreground">No signal data available. Please generate a new signal.</p>
                      </div>
                    )}
                  </div>

                  <aside className="lg:col-span-1">
                    <MarketSidebar 
                        opportunities={opportunities} 
                        isLoading={isOpportunitiesLoading} 
                        onSelect={handleSelectOpportunity}
                        onRefresh={fetchMarketOpportunities}
                        timeframe={selectedTimeframe}
                    />
                  </aside>
                </main>

                <PerformanceDashboard feedback={feedback} />
            </>
        )}

        <footer className="text-center text-muted-foreground text-sm pt-8 space-y-2">
          <p>&copy; 2024 Octa Investments. Developed by Swapnil Baghel.</p>
          <p>Disclaimer: Trading involves substantial risk and is not suitable for every investor. All signals and backtests are for educational purposes only.</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
