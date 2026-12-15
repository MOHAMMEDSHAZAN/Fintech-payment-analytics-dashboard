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
import { PaymentMethodData } from '../types';

interface Props {
  data: PaymentMethodData[];
}

export const PaymentSuccessRateChart: React.FC<Props> = ({ data }) => {
  return (
    <div className="fintech-card p-5 h-[340px] flex flex-col justify-between">
      <div>
        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
          Payment Method Success Rate (%)
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Benchmark conversion efficiency by payment rails
        </p>
      </div>

      <div className="h-[250px] w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} vertical={false} />
            <XAxis dataKey="payment_method" stroke="#64748b" fontSize={11} tickLine={false} />
            <YAxis
              domain={[0, 100]}
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              formatter={(val: any) => [`${val}%`, 'Success Rate']}
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#1e293b',
                borderRadius: '0.75rem',
                fontSize: '12px',
                color: '#fff'
              }}
            />
            <Bar dataKey="success_rate" name="Success Rate %" radius={[6, 6, 0, 0]}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-sr-${index}`}
                  fill={entry.success_rate >= 80 ? '#10b981' : entry.success_rate >= 70 ? '#f59e0b' : '#ef4444'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
