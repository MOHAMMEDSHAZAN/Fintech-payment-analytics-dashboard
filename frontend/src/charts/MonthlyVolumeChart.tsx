import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import { MonthlyTrendData } from '../types';

interface Props {
  data: MonthlyTrendData[];
}

export const MonthlyVolumeChart: React.FC<Props> = ({ data }) => {
  return (
    <div className="fintech-card p-5 h-[340px] flex flex-col justify-between">
      <div>
        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
          Monthly Transaction Volume & Success Distribution
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Transaction volume progression and settlement outcomes
        </p>
      </div>

      <div className="h-[250px] w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="volSuccess" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2b78f6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#2b78f6" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="volFailed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} vertical={false} />
            <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
            <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#1e293b',
                borderRadius: '0.75rem',
                fontSize: '12px',
                color: '#fff'
              }}
            />
            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
            <Area
              type="monotone"
              dataKey="successful_transactions"
              name="Successful Txs"
              stroke="#2b78f6"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#volSuccess)"
            />
            <Area
              type="monotone"
              dataKey="failed_transactions"
              name="Failed Txs"
              stroke="#f43f5e"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#volFailed)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
