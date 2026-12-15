import React, { useState, useEffect } from 'react';
import { Transaction, PaginatedTransactions, FilterState, FilterOptions } from '../types';
import { api } from '../services/api';
import { FilterBar } from '../components/FilterBar';
import { AnomalyBadge } from '../components/AnomalyBadge';
import {
  Download,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Search,
  ExternalLink,
  X,
  CreditCard,
  Building,
  User,
  Clock
} from 'lucide-react';

interface TransactionsPageProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  filterOptions: FilterOptions | null;
  onClearFilters: () => void;
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({
  filters,
  setFilters,
  filterOptions,
  onClearFilters
}) => {
  const [data, setData] = useState<PaginatedTransactions | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [sortBy, setSortBy] = useState('transaction_date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await api.getTransactions({
        page,
        page_size: pageSize,
        sort_by: sortBy,
        sort_order: sortOrder,
        ...filters
      });
      setData(res);
    } catch (err) {
      console.error('Error fetching transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [page, pageSize, sortBy, sortOrder, filters]);

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const handleExportCsv = () => {
    const url = api.getExportCsvUrl(filters);
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Transactions Ledger
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Searchable, auditable payment records with rule-based anomaly detection
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-fintech-500 hover:bg-fintech-600 text-white text-xs font-semibold shadow-md shadow-fintech-500/20 transition-all self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filter Component */}
      <FilterBar
        filters={filters}
        setFilters={setFilters}
        filterOptions={filterOptions}
        onClear={onClearFilters}
      />

      {/* Transactions Table Container */}
      <div className="fintech-card overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 flex-wrap">
          <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Showing {data?.items.length || 0} of {data?.total.toLocaleString() || 0} Records
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th
                  onClick={() => handleSort('transaction_id')}
                  className="px-4 py-3 cursor-pointer hover:text-fintech-500 whitespace-nowrap"
                >
                  <div className="flex items-center gap-1.5">
                    <span>ID</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('transaction_date')}
                  className="px-4 py-3 cursor-pointer hover:text-fintech-500 whitespace-nowrap"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Date & Time</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('customer_name')}
                  className="px-4 py-3 cursor-pointer hover:text-fintech-500 whitespace-nowrap"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Customer</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('merchant_name')}
                  className="px-4 py-3 cursor-pointer hover:text-fintech-500 whitespace-nowrap"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Merchant</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('amount')}
                  className="px-4 py-3 cursor-pointer hover:text-fintech-500 whitespace-nowrap"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Amount</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="px-4 py-3 whitespace-nowrap">Payment Method</th>
                <th
                  onClick={() => handleSort('transaction_status')}
                  className="px-4 py-3 cursor-pointer hover:text-fintech-500 whitespace-nowrap"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Status</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="px-4 py-3 whitespace-nowrap">Failure Reason</th>
                <th className="px-4 py-3 whitespace-nowrap">Risk Flag</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-slate-400">
                    <div className="inline-block w-6 h-6 border-2 border-fintech-500 border-t-transparent rounded-full animate-spin mb-2" />
                    <div>Loading transactions from database...</div>
                  </td>
                </tr>
              ) : data?.items.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-slate-400">
                    No transactions match the selected filter parameters.
                  </td>
                </tr>
              ) : (
                data?.items.map((tx) => (
                  <tr
                    key={tx.transaction_id}
                    onClick={() => setSelectedTx(tx)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/30 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-slate-100">
                      #{tx.transaction_id}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap font-mono text-[11px]">
                      {tx.transaction_date.replace('T', ' ').slice(0, 19)}
                    </td>
                    <td className="px-4 py-3 text-slate-800 dark:text-slate-200">
                      <div>{tx.customer_name || `Cust #${tx.customer_id}`}</div>
                      <div className="text-[10px] text-slate-400">{tx.city}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-800 dark:text-slate-200">
                      <div>{tx.merchant_name || `Merch #${tx.merchant_id}`}</div>
                      <div className="text-[10px] text-slate-400">{tx.merchant_category}</div>
                    </td>
                    <td className="px-4 py-3 font-bold font-sans text-slate-900 dark:text-white whitespace-nowrap">
                      ₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                        {tx.payment_method}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          tx.transaction_status === 'Success'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {tx.transaction_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 max-w-[150px] truncate">
                      {tx.failure_reason || '—'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <AnomalyBadge flag={tx.suspicious_flag} reason={tx.suspicious_reason} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTx(tx);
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

        {/* Pagination Footer */}
        {data && data.total_pages > 1 && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Page {data.page} of {data.total_pages}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                disabled={page >= data.total_pages}
                onClick={() => setPage(p => Math.min(data.total_pages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Row Inspection Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="fintech-card max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedTx(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <span className="p-2 rounded-xl bg-fintech-500/10 text-fintech-500">
                <CreditCard className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Transaction Audit #{selectedTx.transaction_id}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Detailed ledger record and anomaly verification
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Amount</span>
                  <span className="text-base font-bold text-slate-900 dark:text-white">
                    ₹{selectedTx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Status</span>
                  <span className={`inline-block mt-0.5 font-bold ${selectedTx.transaction_status === 'Success' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {selectedTx.transaction_status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold flex items-center gap-1">
                    <User className="w-3 h-3" /> Customer
                  </span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {selectedTx.customer_name}
                  </p>
                  <p className="text-[10px] text-slate-400">ID: {selectedTx.customer_id} • {selectedTx.city}</p>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold flex items-center gap-1">
                    <Building className="w-3 h-3" /> Merchant
                  </span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {selectedTx.merchant_name}
                  </p>
                  <p className="text-[10px] text-slate-400">Category: {selectedTx.merchant_category}</p>
                </div>
              </div>

              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Timestamp & Rails
                </span>
                <p className="text-slate-700 dark:text-slate-300 font-mono mt-0.5">
                  {selectedTx.transaction_date.replace('T', ' ')}
                </p>
                <p className="text-slate-500 mt-0.5">
                  Rail: {selectedTx.payment_method}
                </p>
              </div>

              {selectedTx.failure_reason && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
                  <span className="block text-[10px] uppercase font-bold text-rose-500">Decline Reason</span>
                  <p className="font-medium mt-0.5">{selectedTx.failure_reason}</p>
                </div>
              )}

              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <span className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 mb-1">
                  Risk Assessment
                </span>
                <div className="flex items-center gap-2 mb-1">
                  <AnomalyBadge flag={selectedTx.suspicious_flag} reason={selectedTx.suspicious_reason} />
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-snug">
                  {selectedTx.suspicious_reason}
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setSelectedTx(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
