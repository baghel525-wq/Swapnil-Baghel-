
import React from 'react';
import { RefreshCw, LogOut, LayoutDashboard, Sun, Moon, HelpCircle, User as UserIcon } from 'lucide-react';
import { Timeframe, User } from '../types';

interface HeaderProps {
  autoRefresh: boolean;
  onAutoRefreshChange: (checked: boolean) => void;
  onGenerateSignal: () => void;
  isGenerating: boolean;
  timeframe: Timeframe;
  user: User;
  onLogout: () => void;
  isCreator: boolean;
  onToggleAdmin: () => void;
  isAdminView: boolean;
  currentTheme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenHelp: () => void;
  onToggleProfile: () => void;
  isProfileView: boolean;
}

const Header: React.FC<HeaderProps> = ({ 
    autoRefresh, onAutoRefreshChange, onGenerateSignal, isGenerating, timeframe, 
    user, onLogout, isCreator, onToggleAdmin, isAdminView, currentTheme, onToggleTheme, 
    onOpenHelp, onToggleProfile, isProfileView
}) => {
  return (
    <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-foreground flex items-center gap-3">
          <img src="/icon.svg" alt="Octa Investments Logo" className="w-12 h-12" />
          Octa Investments
        </h1>
        <p className="text-muted-foreground mt-2">
          A self-improving agent for trading insights, developed by Swapnil Baghel.
        </p>
      </div>
      <div className="flex flex-col sm:flex-row items-end sm:items-center gap-4 w-full sm:w-auto">
        <div className="text-right">
            <p className="text-sm text-foreground truncate">{user.username || user.email}</p>
            <p className="text-xs text-muted-foreground">Logged In</p>
        </div>
        {!isAdminView && !isProfileView && (
             <div className="flex items-center space-x-2">
                <label htmlFor="auto-refresh-toggle" className="flex items-center cursor-pointer">
                    <div className="relative">
                    <input 
                        id="auto-refresh-toggle" 
                        type="checkbox" 
                        className="sr-only" 
                        checked={autoRefresh}
                        onChange={(e) => onAutoRefreshChange(e.target.checked)}
                    />
                    <div className={`block w-12 h-6 rounded-full transition-colors ${autoRefresh ? 'bg-primary' : 'bg-secondary'}`}></div>
                    <div className={`dot absolute left-1 top-1 bg-card w-4 h-4 rounded-full transition-transform ${autoRefresh ? 'translate-x-6' : ''}`}></div>
                    </div>
                    <div className="ml-3 text-sm text-foreground">
                    Auto ({timeframe})
                    </div>
                </label>
            </div>
        )}
        <div className="flex items-center gap-2">
            {!isAdminView && !isProfileView && (
                <button
                    onClick={onGenerateSignal}
                    disabled={isGenerating}
                    className="flex items-center justify-center px-4 py-2 bg-primary text-primary-foreground font-semibold rounded-md shadow-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-primary disabled:bg-secondary disabled:cursor-not-allowed transition-all"
                >
                    <RefreshCw className={`w-4 h-4 mr-2 ${isGenerating ? 'animate-spin' : ''}`} />
                    {isGenerating ? '...' : 'New'}
                </button>
            )}
            <button onClick={onOpenHelp} className="p-2 bg-secondary rounded-md text-secondary-foreground hover:bg-secondary/80">
              <HelpCircle size={20} />
            </button>
            <button onClick={onToggleTheme} className="p-2 bg-secondary rounded-md text-secondary-foreground hover:bg-secondary/80">
              {currentTheme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
             <button onClick={onToggleProfile} className="p-2 bg-secondary rounded-md text-secondary-foreground hover:bg-secondary/80">
              <UserIcon size={20} />
            </button>
            {isCreator && (
                <button onClick={onToggleAdmin} className="p-2 bg-secondary rounded-md text-secondary-foreground hover:bg-secondary/80">
                    <LayoutDashboard size={20} />
                </button>
            )}
            <button onClick={onLogout} className="p-2 bg-destructive rounded-md text-destructive-foreground hover:bg-destructive/80">
                <LogOut size={20} />
            </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
