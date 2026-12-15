import React from 'react';
import { AlertTriangle, CheckCircle } from 'lucide-react';

interface AnomalyBadgeProps {
  flag: number;
  reason: string;
}

export const AnomalyBadge: React.FC<AnomalyBadgeProps> = ({ flag, reason }) => {
  if (flag === 0 || reason === 'Normal') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
        <CheckCircle className="w-3 h-3" />
        Normal
      </span>
    );
  }

  // Suspicious record
  return (
    <div className="relative group inline-block">
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 cursor-help animate-pulse">
        <AlertTriangle className="w-3 h-3" />
        Suspicious
      </span>

      {/* Hover tooltip with Rule Details */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 w-64 p-2.5 bg-slate-900 text-white text-[11px] rounded-xl shadow-xl border border-slate-700 pointer-events-none transition-all">
        <div className="font-bold text-rose-400 mb-0.5">Anomaly Flagged</div>
        <p className="text-slate-300 leading-snug">{reason}</p>
        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900" />
      </div>
    </div>
  );
};
