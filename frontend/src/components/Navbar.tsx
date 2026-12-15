import React from 'react';
import { Sun, Moon, RefreshCw, Database, Search } from 'lucide-react';

interface NavbarProps {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  dbStatus?: { connected: boolean; engine: string; database: string };
  globalSearch: string;
  setGlobalSearch: (val: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  theme,
  toggleTheme,
  onRefresh,
  isRefreshing,
  dbStatus,
  globalSearch,
  setGlobalSearch
}) => {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-navy-900/80 backdrop-blur-md px-6 flex items-center justify-between transition-colors">
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Quick search customers, merchants, transaction IDs..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/60 rounded-xl pl-10 pr-4 py-1.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-fintech-500/40 focus:border-fintech-500 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Database Status Indicator */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700">
          <Database className={`w-3.5 h-3.5 ${dbStatus?.connected ? 'text-emerald-500' : 'text-amber-500'}`} />
          <span className="text-slate-600 dark:text-slate-300">
            {dbStatus?.engine || 'Connecting...'}
          </span>
          <span className={`w-2 h-2 rounded-full ${dbStatus?.connected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
        </div>

        {/* Refresh button */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh All Analytics"
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/60 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-fintech-500' : ''}`} />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/60 transition-colors"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400 hover:text-amber-300" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600 hover:text-slate-900" />
          )}
        </button>
      </div>
    </header>
  );
};
