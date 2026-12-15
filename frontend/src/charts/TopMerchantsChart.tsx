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

interface MerchantSummary {
  merchant_name: string;
  merchant_category: string;
  successful_transaction_value: number;
  transaction_count: number;
}

interface Props {
  data: MerchantSummary[];
}

const COLORS = ['#2b78f6', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'];

export const TopMerchantsChart: React.FC<Props> = ({ data }) => {
  const topData = data.slice(0, 6);

  return (
    <div className="fintech-card p-5 h-[340px] flex flex-col justify-between">
      <div>
        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
          Top Merchants by Settled Revenue (₹ INR)
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Highest earning merchant accounts in scope
        </p>
      </div>

      <div className="h-[250px] w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={topData}
            margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} horizontal={false} />
            <XAxis
              type="number"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
            />
            <YAxis
              dataKey="merchant_name"
              type="category"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              width={85}
            />
            <Tooltip
              formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Gross Settled']}
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#1e293b',
                borderRadius: '0.75rem',
                fontSize: '12px',
                color: '#fff'
              }}
            />
            <Bar dataKey="successful_transaction_value" radius={[0, 6, 6, 0]}>
              {topData.map((_, index) => (
                <Cell key={`cell-tm-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
