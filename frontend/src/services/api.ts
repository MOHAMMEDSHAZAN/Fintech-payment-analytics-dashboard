import {
  KPIResponse,
  AutomatedInsight,
  PaginatedTransactions,
  Transaction,
  Customer,
  Merchant,
  PaymentMethodData,
  FailureReasonData,
  MonthlyTrendData,
  DailyTrendData,
  HourlyTrendData,
  DayOfWeekData,
  RiskSummary,
  FilterOptions,
  FilterState
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function buildQuery(params: Record<string, any>): string {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, String(val));
    }
  });
  const str = query.toString();
  return str ? `?${str}` : '';
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {})
    }
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(errorData.message || `Request failed with status ${res.status}`);
  }

  return res.json();
}

export const api = {
  // System Health
  getSystemStatus: () => request<{ status: string; service: string; database: any }>('/api/system/status'),

  // Dashboard
  getKPIs: (filters: Partial<FilterState>) => request<KPIResponse>(`/api/dashboard/kpis${buildQuery(filters)}`),
  getInsights: () => request<AutomatedInsight[]>('/api/dashboard/insights'),
  getFilterOptions: () => request<FilterOptions>('/api/dashboard/filter-options'),

  // Transactions
  getTransactions: (params: {
    page?: number;
    page_size?: number;
    sort_by?: string;
    sort_order?: string;
  } & Partial<FilterState>) => request<PaginatedTransactions>(`/api/transactions${buildQuery(params)}`),

  getTransactionDetail: (id: number) => request<Transaction>(`/api/transactions/${id}`),

  getExportCsvUrl: (filters: Partial<FilterState>) => `${API_BASE_URL}/api/transactions/export/csv${buildQuery(filters)}`,

  // Customers
  getCustomers: (params?: { search?: string; city?: string; segment?: string }) =>
    request<Customer[]>(`/api/customers${buildQuery(params || {})}`),

  getCustomerDetail: (id: number) => request<Customer>(`/api/customers/${id}`),

  // Merchants
  getMerchants: (params?: { search?: string; category?: string; city?: string }) =>
    request<Merchant[]>(`/api/merchants${buildQuery(params || {})}`),

  getMerchantDetail: (id: number) => request<Merchant>(`/api/merchants/${id}`),

  // Payment Methods
  getPaymentMethods: () => request<PaymentMethodData[]>('/api/payment-methods'),

  // Analytics Deep Dives
  getMonthlyAnalytics: (filters?: Partial<FilterState>) =>
    request<MonthlyTrendData[]>(`/api/analytics/monthly${buildQuery(filters || {})}`),

  getPaymentMethodsAnalytics: (filters?: Partial<FilterState>) =>
    request<PaymentMethodData[]>(`/api/analytics/payment-methods${buildQuery(filters || {})}`),

  getMerchantsAnalytics: (limit = 10, category?: string, city?: string) =>
    request<any[]>(`/api/analytics/merchants${buildQuery({ limit, category, city })}`),

  getCustomersAnalytics: (limit = 10, city?: string) =>
    request<any[]>(`/api/analytics/customers${buildQuery({ limit, city })}`),

  getFailureAnalytics: (filters?: Partial<FilterState>) =>
    request<FailureReasonData[]>(`/api/analytics/failures${buildQuery(filters || {})}`),

  getHourlyAnalytics: () => request<HourlyTrendData[]>('/api/analytics/hourly'),

  getDailyAnalytics: (limit = 30) => request<DailyTrendData[]>(`/api/analytics/daily?limit=${limit}`),

  getDayOfWeekAnalytics: () => request<DayOfWeekData[]>('/api/analytics/days-of-week'),

  // Risk / Anomaly
  getSuspiciousTransactions: (limit = 100, only_suspicious = true) =>
    request<Transaction[]>(`/api/risk/suspicious-transactions${buildQuery({ limit, only_suspicious })}`),

  getRiskSummary: () => request<RiskSummary>('/api/risk/summary'),
};
