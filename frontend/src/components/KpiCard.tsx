import React from 'react';
import { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  variant?: 'blue' | 'emerald' | 'rose' | 'amber' | 'indigo' | 'purple';
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'blue',
}) => {
  const variantStyles = {
    blue: {
      bg: 'bg-blue-500/10 dark:bg-blue-500/10',
      text: 'text-blue-600 dark:text-blue-400',
      border: 'hover:border-blue-500/40',
      glow: 'group-hover:shadow-blue-500/10'
    },
    emerald: {
      bg: 'bg-emerald-500/10 dark:bg-emerald-500/10',
      text: 'text-emerald-600 dark:text-emerald-400',
      border: 'hover:border-emerald-500/40',
      glow: 'group-hover:shadow-emerald-500/10'
    },
    rose: {
      bg: 'bg-rose-500/10 dark:bg-rose-500/10',
      text: 'text-rose-600 dark:text-rose-400',
      border: 'hover:border-rose-500/40',
      glow: 'group-hover:shadow-rose-500/10'
    },
    amber: {
      bg: 'bg-amber-500/10 dark:bg-amber-500/10',
      text: 'text-amber-600 dark:text-amber-400',
      border: 'hover:border-amber-500/40',
      glow: 'group-hover:shadow-amber-500/10'
    },
    indigo: {
      bg: 'bg-indigo-500/10 dark:bg-indigo-500/10',
      text: 'text-indigo-600 dark:text-indigo-400',
      border: 'hover:border-indigo-500/40',
      glow: 'group-hover:shadow-indigo-500/10'
    },
    purple: {
      bg: 'bg-purple-500/10 dark:bg-purple-500/10',
      text: 'text-purple-600 dark:text-purple-400',
      border: 'hover:border-purple-500/40',
      glow: 'group-hover:shadow-purple-500/10'
    },
  }[variant];

  return (
    <div className={`fintech-card group p-5 transition-all duration-300 relative overflow-hidden ${variantStyles.border} ${variantStyles.glow}`}>
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {title}
          </span>
          <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1.5 font-sans">
            {value}
          </div>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {subtitle}
            </p>
          )}
        </div>

        <div className={`p-2.5 rounded-xl ${variantStyles.bg} ${variantStyles.text}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {trend && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
          <span className={`font-semibold flex items-center gap-1 ${trend.isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
            {trend.value}
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">vs target rate</span>
        </div>
      )}
    </div>
  );
};
