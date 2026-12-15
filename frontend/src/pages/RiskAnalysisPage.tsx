import React, { useState, useEffect } from 'react';
import { Transaction, RiskSummary } from '../types';
import { api } from '../services/api';
import { AnomalyBadge } from '../components/AnomalyBadge';
import { ShieldAlert, AlertTriangle, Zap, DollarSign, Clock, Users, Store, CheckCircle } from 'lucide-react';

export const RiskAnalysisPage: React.FC = () => {
  const [records, setRecords] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<RiskSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterRule, setFilterRule] = useState<string>('all');

  const fetchRiskData = async () => {
    setLoading(true);
    try {
      const [recRes, sumRes] = await Promise.all([
        api.getSuspiciousTransactions(100, true),
        api.getRiskSummary()
      ]);
      setRecords(recRes);
      setSummary(sumRes);
    } catch (err) {
      console.error('Error fetching risk analysis:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiskData();
  }, []);

  const filteredRecords = filterRule === 'all'
    ? records
    : records.filter(r => r.suspicious_reason.includes(filterRule));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <ShieldAlert className="w-5 h-5 text-rose-500" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Risk & Anomaly Intelligence Engine
          </h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Deterministic rule-based fraud screening, velocity thresholds, spend spikes, and high-risk entity monitoring
        </p>
      </div>

      {/* Risk Rule KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Flagged Total */}
        <div className="fintech-card p-4 border-rose-500/30 bg-rose-500/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-rose-500 uppercase tracking-wider">
              Total Flagged
            </span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400">
            {summary?.total_flagged_transactions ?? '—'}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Requiring manual audit</p>
        </div>

        {/* Rule 3: High Value */}
        <div className="fintech-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Rule 3: High-Value
            </span>
            <DollarSign className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
            {summary?.high_value_anomalies ?? 0}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">&gt; ₹100,000 threshold</p>
        </div>

        {/* Rule 1: Spend Spike */}
        <div className="fintech-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Rule 1: Spend Spike
            </span>
            <Zap className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
            {summary?.spend_spike_anomalies ?? 0}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">&gt; 3x customer average</p>
        </div>

        {/* High Risk Entities */}
        <div className="fintech-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              High-Risk Merchants
            </span>
            <Store className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
            {summary?.high_risk_merchants_count ?? 0}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Failure rate &gt; 25%</p>
        </div>
      </div>

      {/* Rule Explanations Banner */}
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 text-xs">
        <h4 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-fintech-500" />
          Deterministic Fraud Detection Rules Configuration
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-slate-600 dark:text-slate-300">
          <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-fintech-500 block">Rule 1: Spend Spikes</span>
            Amount exceeds 3x customer historical average and exceeds ₹15,000 baseline.
          </div>
          <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-fintech-500 block">Rule 2: Repeated Declines</span>
            Same customer records 3 or more declined transactions in the ledger.
          </div>
          <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-fintech-500 block">Rule 3: High-Value Threshold</span>
            Single transaction value equal to or exceeding ₹100,000.
          </div>
          <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-fintech-500 block">Rule 4: High-Velocity Rapid Fires</span>
            2 or more transactions triggered by the same customer within 3 minutes.
          </div>
          <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-fintech-500 block">Rule 5: Technical Failures</span>
            Repeated technical decline patterns clustered on specific merchant gateways.
          </div>
        </div>
      </div>

      {/* Filter Rule Selector */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">Filter by Rule:</span>
        {['all', 'Rule 1', 'Rule 2', 'Rule 3', 'Rule 4'].map((rule) => (
          <button
            key={rule}
            onClick={() => setFilterRule(rule)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              filterRule === rule
                ? 'bg-fintech-500 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {rule === 'all' ? 'All Flagged' : rule}
          </button>
        ))}
      </div>

      {/* Suspicious Transactions Table */}
      <div className="fintech-card overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Flagged Transactions Audit Table ({filteredRecords.length} records)
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Date & Time</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Merchant</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Rail</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Flagged Reason & Rule Trigger</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-slate-400">
                    <div className="inline-block w-6 h-6 border-2 border-fintech-500 border-t-transparent rounded-full animate-spin mb-2" />
                    <div>Screening transactions against anomaly detection heuristics...</div>
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-slate-400">
                    No suspicious transactions matched this rule.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((tx) => (
                  <tr key={tx.transaction_id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-slate-100">
                      #{tx.transaction_id}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {tx.transaction_date.replace('T', ' ').slice(0, 19)}
                    </td>
                    <td className="px-4 py-3 text-slate-800 dark:text-slate-200">
                      <div>{tx.customer_name}</div>
                      <div className="text-[10px] text-slate-400">ID #{tx.customer_id}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-800 dark:text-slate-200">
                      <div>{tx.merchant_name}</div>
                      <div className="text-[10px] text-slate-400">{tx.merchant_category}</div>
                    </td>
                    <td className="px-4 py-3 font-bold font-sans text-rose-600 dark:text-rose-400 whitespace-nowrap">
                      ₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {tx.payment_method}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        tx.transaction_status === 'Success'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                      }`}>
                        {tx.transaction_status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <AnomalyBadge flag={tx.suspicious_flag} reason={tx.suspicious_reason} />
                        <span className="text-[11px] text-slate-600 dark:text-slate-300">
                          {tx.suspicious_reason}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
