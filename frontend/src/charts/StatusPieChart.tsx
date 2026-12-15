import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend
} from 'recharts';

interface Props {
  successful: number;
  failed: number;
}

export const StatusPieChart: React.FC<Props> = ({ successful, failed }) => {
  const total = successful + failed;
  const data = [
    { name: 'Successful', value: successful, color: '#10b981' },
    { name: 'Failed', value: failed, color: '#ef4444' },
  ];

  return (
    <div className="fintech-card p-5 h-[340px] flex flex-col justify-between">
      <div>
        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
          Transaction Status Ratio
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Global settlement efficiency comparison
        </p>
      </div>

      <div className="h-[250px] w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="45%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={5}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-status-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(val: any) => [
                `${val} (${total > 0 ? ((val / total) * 100).toFixed(1) : 0}%)`,
                ''
              ]}
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#1e293b',
                borderRadius: '0.75rem',
                fontSize: '12px',
                color: '#fff'
              }}
            />
            <Legend
              verticalAlign="bottom"
              wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
