import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';
import { DayOfWeekData } from '../types';

interface Props {
  data: DayOfWeekData[];
}

const COLORS = ['#3b82f6', '#2563eb', '#1d4ed8', '#1e40af', '#4f46e5', '#6366f1', '#8b5cf6'];

export const PeakDaysChart: React.FC<Props> = ({ data }) => {
  return (
    <div className="fintech-card p-5 h-[340px] flex flex-col justify-between">
      <div>
        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
          Peak Transaction Days (Monday – Sunday)
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Weekly volume distribution and day-wise payment demand
        </p>
      </div>

      <div className="h-[250px] w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} vertical={false} />
            <XAxis
              dataKey="day_name"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              tickFormatter={(d) => d.slice(0, 3)}
            />
            <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
            <Tooltip
              formatter={(val: any) => [`${val} transactions`, 'Volume']}
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#1e293b',
                borderRadius: '0.75rem',
                fontSize: '12px',
                color: '#fff'
              }}
            />
            <Bar dataKey="transaction_count" radius={[6, 6, 0, 0]}>
              {data.map((_, index) => (
                <Cell key={`cell-day-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
