export interface KPIResponse {
  total_transactions: number;
  successful_transactions: number;
  failed_transactions: number;
  success_rate: number;
  failure_rate: number;
  total_transaction_value: number;
  successful_transaction_value: number;
  failed_transaction_value: number;
  average_transaction_value: number;
  active_customers: number;
  high_value_customers: number;
  total_customers: number;
  total_merchants: number;
  max_transaction_value: number;
  min_transaction_value: number;
}

export interface AutomatedInsight {
  id: string;
  category: string;
  title: string;
  description: string;
  metric: string;
  type: 'positive' | 'warning' | 'info' | 'highlight';
}

export interface Transaction {
  transaction_id: number;
  customer_id: number;
  customer_name?: string;
  merchant_id: number;
  merchant_name?: string;
  merchant_category?: string;
  city?: string;
  transaction_date: string;
  amount: number;
  payment_method: 'UPI' | 'Credit Card' | 'Debit Card' | 'Net Banking';
  transaction_status: 'Success' | 'Failed';
  failure_reason?: string | null;
  suspicious_flag: number;
  suspicious_reason: string;
}

export interface PaginatedTransactions {
  items: Transaction[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface Customer {
  customer_id: number;
  customer_name: string;
  city: string;
  signup_date: string;
  total_transactions: number;
  successful_transactions: number;
  failed_transactions: number;
  total_spending: number;
  successful_spending: number;
  average_transaction_value: number;
  status: 'Active' | 'Inactive';
  segment: 'High Value' | 'Medium Value' | 'Low Value';
  favorite_merchant?: string;
  payment_methods_used?: string[];
  recent_transactions?: any[];
}

export interface Merchant {
  merchant_id: number;
  merchant_name: string;
  merchant_category: string;
  city: string;
  transaction_volume: number;
  successful_transactions: number;
  failed_transactions: number;
  success_rate: number;
  failure_rate: number;
  transaction_value: number;
  successful_transaction_value: number;
  average_transaction_value: number;
  top_customers?: any[];
  failure_reasons?: any[];
}

export interface PaymentMethodData {
  payment_method: string;
  transaction_count: number;
  successful_transactions: number;
  failed_transactions: number;
  success_rate: number;
  failure_rate: number;
  transaction_value: number;
  successful_transaction_value: number;
  average_transaction_value: number;
}

export interface FailureReasonData {
  failure_reason: string;
  failure_count: number;
  failed_amount: number;
  percentage_of_total: number;
}

export interface MonthlyTrendData {
  month: string;
  transaction_count: number;
  successful_transactions: number;
  failed_transactions: number;
  transaction_value: number;
  successful_transaction_value: number;
  success_rate: number;
}

export interface DailyTrendData {
  date: string;
  transaction_count: number;
  successful_transactions: number;
  failed_transactions: number;
  transaction_value: number;
  successful_transaction_value: number;
}

export interface HourlyTrendData {
  hour: number;
  transaction_volume: number;
  successful_transactions: number;
  failed_transactions: number;
  transaction_value: number;
  average_transaction_value: number;
}

export interface DayOfWeekData {
  day_name: string;
  day_num: number;
  transaction_count: number;
  successful_transactions: number;
  transaction_value: number;
}

export interface RiskSummary {
  total_flagged_transactions: number;
  high_value_anomalies: number;
  rapid_succession_anomalies: number;
  spend_spike_anomalies: number;
  repeated_failures_anomalies: number;
  high_risk_merchants_count: number;
  high_risk_methods_count: number;
}

export interface FilterOptions {
  cities: string[];
  merchants: { merchant_id: number; merchant_name: string; merchant_category: string }[];
  categories: string[];
  payment_methods: string[];
  statuses: string[];
  failure_reasons: string[];
}

export interface FilterState {
  search: string;
  date_from: string;
  date_to: string;
  city: string;
  merchant_id: string;
  category: string;
  payment_method: string;
  status: string;
  failure_reason: string;
}
