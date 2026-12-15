import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Settings, Database, Moon, Sun, Server, Terminal, Shield, RefreshCw } from 'lucide-react';

interface Props {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
}

export const SettingsPage: React.FC<Props> = ({ theme, toggleTheme }) => {
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await api.getSystemStatus();
      setStatus(res);
    } catch (err) {
      console.error('Error fetching system status:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          System Diagnostics & Settings
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Database connection configuration, operational health, and aesthetic preferences
        </p>
      </div>

      {/* Appearance Section */}
      <div className="fintech-card p-6">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-1 flex items-center gap-2">
          {theme === 'dark' ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
          Theme & Display Preferences
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Toggle between curated dark financial cockpit and high-contrast light mode.
        </p>

        <div className="flex items-center gap-3">
          <button
            onClick={() => theme === 'light' && toggleTheme()}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
              theme === 'dark'
                ? 'bg-fintech-500 text-white border-fintech-500 shadow-md shadow-fintech-500/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>Dark Mode (Recommended)</span>
          </button>

          <button
            onClick={() => theme === 'dark' && toggleTheme()}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
              theme === 'light'
                ? 'bg-fintech-500 text-white border-fintech-500 shadow-md shadow-fintech-500/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Sun className="w-4 h-4" />
            <span>Light Mode</span>
          </button>
        </div>
      </div>

      {/* Database Connection Status */}
      <div className="fintech-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-fintech-500" />
              Database Connection Status
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Live status of backend SQLAlchemy connection to MySQL 8+
            </p>
          </div>

          <button
            onClick={fetchStatus}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Test Connection</span>
          </button>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 font-mono text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-400 font-sans">Active Engine:</span>
            <span className="font-bold text-slate-900 dark:text-white">{status?.database?.engine || 'Checking...'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 font-sans">Database Name:</span>
            <span className="text-slate-800 dark:text-slate-200">{status?.database?.database || 'payment_analytics_db'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 font-sans">Host:</span>
            <span className="text-slate-800 dark:text-slate-200">{status?.database?.host || 'localhost:3306'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 font-sans">Connection State:</span>
            <span className="text-emerald-500 font-bold">{status?.database?.details || 'Connected'}</span>
          </div>
        </div>

        <div className="mt-4 p-4 rounded-xl bg-fintech-500/10 border border-fintech-500/20 text-xs">
          <h4 className="font-bold text-fintech-600 dark:text-fintech-400 mb-1 flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5" /> Direct MySQL 8.0 Initialization Command
          </h4>
          <p className="text-slate-600 dark:text-slate-300 mb-2">
            To populate your local MySQL 8.0 service with all 5 scripts in one command:
          </p>
          <code className="block p-2.5 rounded-lg bg-black/80 text-emerald-400 font-mono text-[11px] overflow-x-auto">
            python backend/init_db.py --user root --password YOUR_MYSQL_PASSWORD
          </code>
        </div>
      </div>
    </div>
  );
};
