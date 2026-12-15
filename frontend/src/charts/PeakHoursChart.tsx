import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { HourlyTrendData } from '../types';

interface Props {
  data: HourlyTrendData[];
}

export const PeakHoursChart: React.FC<Props> = ({ data }) => {
  return (
    <div className="fintech-card p-5 h-[340px] flex flex-col justify-between">
      <div>
        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
          Peak Transaction Hours (24-Hour Distribution)
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Temporal concurrency pattern across hours 00:00 to 23:00
        </p>
      </div>

      <div className="h-[250px] w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="peakHourGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} vertical={false} />
            <XAxis
              dataKey="hour"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              tickFormatter={(h) => `${h}:00`}
            />
            <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
            <Tooltip
              labelFormatter={(h) => `Hour: ${h}:00 - ${h}:59`}
              formatter={(val: any) => [`${val} transactions`, 'Volume']}
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#1e293b',
                borderRadius: '0.75rem',
                fontSize: '12px',
                color: '#fff'
              }}
            />
            <Area
              type="monotone"
              dataKey="transaction_volume"
              name="Volume"
              stroke="#8b5cf6"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#peakHourGlow)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
