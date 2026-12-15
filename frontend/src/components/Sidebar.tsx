import React from 'react';
import {
  LayoutDashboard,
  CreditCard,
  Users,
  Store,
  WalletCards,
  ShieldAlert,
  BarChart3,
  Settings,
  TrendingUp
} from 'lucide-react';

export type NavTab = 
  | 'dashboard' 
  | 'transactions' 
  | 'customers' 
  | 'merchants' 
  | 'payment_methods' 
  | 'risk' 
  | 'analytics' 
  | 'settings';

interface SidebarProps {
  currentTab: NavTab;
  setCurrentTab: (tab: NavTab) => void;
  anomaliesCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, setCurrentTab, anomaliesCount = 0 }) => {
  const navItems = [
    { id: 'dashboard' as NavTab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions' as NavTab, label: 'Transactions', icon: CreditCard },
    { id: 'customers' as NavTab, label: 'Customers', icon: Users },
    { id: 'merchants' as NavTab, label: 'Merchants', icon: Store },
    { id: 'payment_methods' as NavTab, label: 'Payment Methods', icon: WalletCards },
    { id: 'risk' as NavTab, label: 'Risk Analysis', icon: ShieldAlert, badge: anomaliesCount },
    { id: 'analytics' as NavTab, label: 'Analytics', icon: BarChart3 },
    { id: 'settings' as NavTab, label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 flex flex-col justify-between transition-colors shrink-0">
      <div>
        {/* Brand Header */}
        <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-200 dark:border-slate-800">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-fintech-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-fintech-500/25">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-tight text-slate-900 dark:text-white leading-none">
              FinTech Analytics
            </h1>
            <p className="text-[10px] font-semibold text-fintech-500 dark:text-fintech-400 mt-1 uppercase tracking-wider">
              Payment Intelligence
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all ${
                  isActive
                    ? 'bg-fintech-500/10 text-fintech-600 dark:text-fintech-400 border border-fintech-500/20 font-semibold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-fintech-500' : 'text-slate-400 dark:text-slate-500'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-500/15 text-rose-500 border border-rose-500/20">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer System Status */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/50">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
            <span>RDBMS Engine</span>
            <span className="text-emerald-500 font-mono">ONLINE</span>
          </div>
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            MySQL 8.0+ Analytics
          </p>
          <div className="mt-2 w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full w-full animate-pulse" />
          </div>
        </div>
      </div>
    </aside>
  );
};
