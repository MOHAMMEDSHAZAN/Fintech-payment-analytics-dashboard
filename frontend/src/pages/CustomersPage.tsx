import React, { useState, useEffect } from 'react';
import { Customer } from '../types';
import { api } from '../services/api';
import { Users, Search, Award, CheckCircle, XCircle, ArrowRight, ExternalLink, X, MapPin, Calendar, Heart } from 'lucide-react';

export const CustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [segment, setSegment] = useState('');
  const [selectedCust, setSelectedCust] = useState<Customer | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.getCustomers({ search, segment: segment || undefined });
      setCustomers(res);
    } catch (err) {
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchCustomers, 300);
    return () => clearTimeout(timer);
  }, [search, segment]);

  const handleOpenDetail = async (id: number) => {
    setDetailLoading(true);
    try {
      const res = await api.getCustomerDetail(id);
      setSelectedCust(res);
    } catch (err) {
      console.error('Error fetching customer detail:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const getSegmentBadge = (seg: string) => {
    switch (seg) {
      case 'High Value':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      case 'Medium Value':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
      default:
        return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Customer Analytics & Portfolios
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Customer lifetime spending, segmentation, conversion behavior, and favorite merchants
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search customer name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-fintech-500"
            />
          </div>

          <select
            value={segment}
            onChange={(e) => setSegment(e.target.value)}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-fintech-500"
          >
            <option value="">All Segments</option>
            <option value="High Value">High Value (&gt; ₹10k)</option>
            <option value="Medium Value">Medium Value</option>
            <option value="Low Value">Low Value</option>
          </select>
        </div>
      </div>

      {/* Customers List Table */}
      <div className="fintech-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Signup Date</th>
                <th className="px-4 py-3">Total Spend</th>
                <th className="px-4 py-3">Successful Spend</th>
                <th className="px-4 py-3">Transactions</th>
                <th className="px-4 py-3">Avg Ticket</th>
                <th className="px-4 py-3">Segment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-slate-400">
                    <div className="inline-block w-6 h-6 border-2 border-fintech-500 border-t-transparent rounded-full animate-spin mb-2" />
                    <div>Loading customer analytics from MySQL...</div>
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-slate-400">
                    No customers match the current filter.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr
                    key={c.customer_id}
                    onClick={() => handleOpenDetail(c.customer_id)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/30 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                      <div>{c.customer_name}</div>
                      <span className="text-[10px] font-mono text-slate-400">ID #{c.customer_id}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {c.city || '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                      {c.signup_date}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-slate-700 dark:text-slate-300">
                      ₹{c.total_spending.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      ₹{c.successful_spending.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-emerald-600 font-bold">{c.successful_transactions}</span>
                      <span className="text-slate-400"> / {c.total_transactions}</span>
                    </td>
                    <td className="px-4 py-3 font-mono">
                      ₹{Math.round(c.average_transaction_value).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getSegmentBadge(c.segment)}`}>
                        {c.segment}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        c.status === 'Active'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          : 'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDetail(c.customer_id);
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

      {/* Customer Detail Modal */}
      {selectedCust && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="fintech-card max-w-xl w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedCust(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-fintech-500/10 text-fintech-500 flex items-center justify-center font-bold text-lg">
                {selectedCust.customer_name.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                  {selectedCust.customer_name}
                </h3>
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {selectedCust.city}</span>
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Member since {selectedCust.signup_date}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              {/* Metric Cards */}
              <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400">Total Spend</span>
                  <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                    ₹{selectedCust.successful_spending.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400">Success Rate</span>
                  <div className="text-base font-bold text-emerald-500 mt-0.5">
                    {selectedCust.total_transactions > 0
                      ? `${Math.round((selectedCust.successful_transactions / selectedCust.total_transactions) * 100)}%`
                      : '0%'}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400">Avg Ticket</span>
                  <div className="text-base font-bold text-indigo-500 mt-0.5">
                    ₹{Math.round(selectedCust.average_transaction_value).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Preferences */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold flex items-center gap-1 mb-1">
                    <Heart className="w-3 h-3 text-rose-500" /> Favorite Merchant
                  </span>
                  <p className="font-bold text-sm text-slate-800 dark:text-slate-200">
                    {selectedCust.favorite_merchant || 'N/A'}
                  </p>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold mb-1">
                    Payment Channels Used
                  </span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedCust.payment_methods_used?.map((pm) => (
                      <span key={pm} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                        {pm}
                      </span>
                    )) || <span className="text-slate-400">None</span>}
                  </div>
                </div>
              </div>

              {/* Recent Transactions */}
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2">
                  Recent Purchase History
                </h4>
                <div className="space-y-1.5">
                  {selectedCust.recent_transactions?.map((tx: any) => (
                    <div
                      key={tx.transaction_id}
                      className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800/80 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/30"
                    >
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                          {tx.merchant_name}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {tx.transaction_date.replace('T', ' ')} • {tx.payment_method}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold font-mono text-slate-900 dark:text-white block">
                          ₹{Number(tx.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                        <span className={`text-[10px] font-bold ${tx.transaction_status === 'Success' ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {tx.transaction_status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
