import React, { useState, useEffect } from 'react';
import { Merchant } from '../types';
import { api } from '../services/api';
import { Store, Search, ExternalLink, X, MapPin, Tag, TrendingUp, AlertTriangle } from 'lucide-react';

export const MerchantsPage: React.FC = () => {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [selectedMerch, setSelectedMerch] = useState<Merchant | null>(null);

  const fetchMerchants = async () => {
    setLoading(true);
    try {
      const res = await api.getMerchants({ search, category: category || undefined });
      setMerchants(res);
    } catch (err) {
      console.error('Error fetching merchants:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchMerchants, 300);
    return () => clearTimeout(timer);
  }, [search, category]);

  const handleOpenDetail = async (id: number) => {
    try {
      const res = await api.getMerchantDetail(id);
      setSelectedMerch(res);
    } catch (err) {
      console.error('Error loading merchant detail:', err);
    }
  };

  const categories = Array.from(new Set(merchants.map(m => m.merchant_category))).sort();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Merchant Analytics & Performance
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Settlement volume, channel revenue, conversion rates, and decline patterns
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search merchant name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-fintech-500"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-fintech-500"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Merchants Table */}
      <div className="fintech-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Merchant</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Total Volume</th>
                <th className="px-4 py-3">Settled Revenue</th>
                <th className="px-4 py-3">Success Rate</th>
                <th className="px-4 py-3">Failure Rate</th>
                <th className="px-4 py-3">Avg Ticket</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-slate-400">
                    <div className="inline-block w-6 h-6 border-2 border-fintech-500 border-t-transparent rounded-full animate-spin mb-2" />
                    <div>Loading merchant analytics from MySQL...</div>
                  </td>
                </tr>
              ) : merchants.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-slate-400">
                    No merchants found matching the filter criteria.
                  </td>
                </tr>
              ) : (
                merchants.map((m) => (
                  <tr
                    key={m.merchant_id}
                    onClick={() => handleOpenDetail(m.merchant_id)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/30 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                      <div>{m.merchant_name}</div>
                      <span className="text-[10px] font-mono text-slate-400">ID #{m.merchant_id}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                        {m.merchant_category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {m.city || '—'}
                    </td>
                    <td className="px-4 py-3 font-mono">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{m.transaction_volume}</span>
                      <span className="text-[10px] text-slate-400"> ({m.successful_transactions} settled)</span>
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      ₹{m.successful_transaction_value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-emerald-500 font-bold">{m.success_rate}%</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`font-bold ${m.failure_rate > 20 ? 'text-rose-500' : 'text-slate-400'}`}>
                        {m.failure_rate}%
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono">
                      ₹{Math.round(m.average_transaction_value).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDetail(m.merchant_id);
                        }}
                        className="p-1 text-slate-400 hover:text-fintech-500 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Merchant Inspection Modal */}
      {selectedMerch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="fintech-card max-w-xl w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedMerch(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-lg">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                  {selectedMerch.merchant_name}
                </h3>
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  <span className="flex items-center gap-1"><Tag className="w-3 h-3" /> {selectedMerch.merchant_category}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {selectedMerch.city}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              {/* Metrics */}
              <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400">Settled Value</span>
                  <div className="text-base font-bold text-emerald-500 mt-0.5">
                    ₹{selectedMerch.successful_transaction_value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400">Success Rate</span>
                  <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                    {selectedMerch.success_rate}%
                  </div>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400">Failure Rate</span>
                  <div className={`text-base font-bold mt-0.5 ${selectedMerch.failure_rate > 20 ? 'text-rose-500' : 'text-slate-400'}`}>
                    {selectedMerch.failure_rate}%
                  </div>
                </div>
              </div>

              {/* Top Customers */}
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-fintech-500" /> Top Spending Patrons
                </h4>
                <div className="space-y-1.5">
                  {selectedMerch.top_customers && selectedMerch.top_customers.length > 0 ? (
                    selectedMerch.top_customers.map((c: any) => (
                      <div
                        key={c.customer_id}
                        className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800/80 flex items-center justify-between"
                      >
                        <div>
                          <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                            {c.customer_name}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {c.city} • {c.tx_count} orders
                          </span>
                        </div>
                        <span className="font-bold font-mono text-emerald-600 dark:text-emerald-400">
                          ₹{Number(c.spend).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-slate-400 p-2">No customer purchases recorded yet.</div>
                  )}
                </div>
              </div>

              {/* Failure Reasons Breakdown */}
              {selectedMerch.failure_reasons && selectedMerch.failure_reasons.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-1.5 text-rose-500">
                    <AlertTriangle className="w-3.5 h-3.5" /> Decline Causes Breakdown
                  </h4>
                  <div className="space-y-1.5">
                    {selectedMerch.failure_reasons.map((fr: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg bg-rose-500/5 border border-rose-500/15 flex items-center justify-between"
                      >
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {fr.failure_reason || 'Technical Decline'}
                        </span>
                        <div className="text-right">
                          <span className="font-bold text-rose-500 block">
                            {fr.cnt} declines
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            ₹{Number(fr.val).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
