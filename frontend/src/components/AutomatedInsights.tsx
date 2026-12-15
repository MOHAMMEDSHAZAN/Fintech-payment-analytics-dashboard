import React from 'react';
import { AutomatedInsight } from '../types';
import { Sparkles, AlertCircle, TrendingUp, Clock, CheckCircle } from 'lucide-react';

interface AutomatedInsightsProps {
  insights: AutomatedInsight[];
}

export const AutomatedInsights: React.FC<AutomatedInsightsProps> = ({ insights }) => {
  if (!insights || insights.length === 0) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />;
      case 'positive':
        return <TrendingUp className="w-4 h-4 text-emerald-500 shrink-0" />;
      case 'info':
        return <Clock className="w-4 h-4 text-blue-500 shrink-0" />;
      default:
        return <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />;
    }
  };

  const getCardStyle = (type: string) => {
    switch (type) {
      case 'warning':
        return 'bg-rose-500/5 border-rose-500/20 text-rose-950 dark:text-rose-100';
      case 'positive':
        return 'bg-emerald-500/5 border-emerald-500/20 text-emerald-950 dark:text-emerald-100';
      case 'info':
        return 'bg-blue-500/5 border-blue-500/20 text-blue-950 dark:text-blue-100';
      default:
        return 'bg-indigo-500/5 border-indigo-500/20 text-indigo-950 dark:text-indigo-100';
    }
  };

  return (
    <div className="fintech-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Automated Dynamic Insights & Intelligence
        </h2>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
          SQL Aggregated
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className={`p-4 rounded-xl border transition-all hover:scale-[1.01] ${getCardStyle(insight.type)}`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {insight.category}
              </span>
              {getIcon(insight.type)}
            </div>
            <h3 className="font-semibold text-xs text-slate-900 dark:text-slate-100 mb-1">
              {insight.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
              {insight.description}
            </p>
            <div className="text-[11px] font-mono font-bold px-2 py-1 rounded bg-black/5 dark:bg-white/5 inline-block text-slate-800 dark:text-slate-200">
              {insight.metric}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
