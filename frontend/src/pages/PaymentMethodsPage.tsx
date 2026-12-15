import React from 'react';
import { PaymentMethodData, FailureReasonData } from '../types';
import { PaymentDistributionChart } from '../charts/PaymentDistributionChart';
import { PaymentSuccessRateChart } from '../charts/PaymentSuccessRateChart';
import { FailureReasonsChart } from '../charts/FailureReasonsChart';
import { WalletCards, Zap, CreditCard, Landmark, CheckCircle, XCircle } from 'lucide-react';

interface Props {
  data: PaymentMethodData[];
  failureData: FailureReasonData[];
  isLoading: boolean;
}

export const PaymentMethodsPage: React.FC<Props> = ({ data, failureData, isLoading }) => {
  if (isLoading || !data) {
    return (
      <div className="py-20 flex justify-center">
        <div className="w-8 h-8 border-4 border-fintech-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const getMethodIcon = (name: string) => {
    switch (name) {
      case 'UPI':
        return <Zap className="w-5 h-5 text-amber-500" />;
      case 'Credit Card':
        return <CreditCard className="w-5 h-5 text-blue-500" />;
      case 'Debit Card':
        return <CreditCard className="w-5 h-5 text-emerald-500" />;
      default:
        return <Landmark className="w-5 h-5 text-purple-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          Payment Method Rail Analytics
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Comparative benchmarks across UPI, Credit Card, Debit Card, and Net Banking infrastructure
        </p>
      </div>

      {/* 4 Rail Comparative Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.map((pm) => (
          <div key={pm.payment_method} className="fintech-card p-5 relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <span className="font-bold text-sm text-slate-900 dark:text-white">
                {pm.payment_method}
              </span>
              <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800">
                {getMethodIcon(pm.payment_method)}
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Total Volume:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {pm.transaction_count.toLocaleString()} txs
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Settled Value:</span>
                <span className="font-bold font-mono text-emerald-600 dark:text-emerald-400">
                  ₹{(pm.successful_transaction_value / 100000).toFixed(2)}L
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Avg Ticket:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  ₹{Math.round(pm.average_transaction_value).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Success Rate:</span>
                <span className={`font-bold ${pm.success_rate >= 80 ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {pm.success_rate}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <PaymentDistributionChart data={data} />
        <PaymentSuccessRateChart data={data} />
      </div>

      <div className="fintech-card p-6">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-4">
          Detailed Channel Performance Matrix
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Transaction Count</th>
                <th className="px-4 py-3">Successful Txs</th>
                <th className="px-4 py-3">Failed Txs</th>
                <th className="px-4 py-3">Success Rate</th>
                <th className="px-4 py-3">Failure Rate</th>
                <th className="px-4 py-3">Gross Value (INR)</th>
                <th className="px-4 py-3">Settled Value (INR)</th>
                <th className="px-4 py-3">Avg Ticket Size</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium font-mono">
              {data.map((pm) => (
                <tr key={pm.payment_method} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-3 font-sans font-bold text-slate-900 dark:text-white">
                    {pm.payment_method}
                  </td>
                  <td className="px-4 py-3 text-slate-800 dark:text-slate-200">
                    {pm.transaction_count}
                  </td>
                  <td className="px-4 py-3 text-emerald-500 font-bold">
                    {pm.successful_transactions}
                  </td>
                  <td className="px-4 py-3 text-rose-500">
                    {pm.failed_transactions}
                  </td>
                  <td className="px-4 py-3 text-emerald-500 font-bold">
                    {pm.success_rate}%
                  </td>
                  <td className="px-4 py-3 text-rose-500">
                    {pm.failure_rate}%
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                    ₹{pm.transaction_value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-4 py-3 text-emerald-600 dark:text-emerald-400 font-bold">
                    ₹{pm.successful_transaction_value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                    ₹{pm.average_transaction_value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
