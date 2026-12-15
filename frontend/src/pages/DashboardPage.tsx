import React from 'react';
import {
  KPIResponse,
  AutomatedInsight,
  MonthlyTrendData,
  PaymentMethodData,
  FailureReasonData,
  HourlyTrendData,
  DayOfWeekData
} from '../types';
import { KpiCard } from '../components/KpiCard';
import { AutomatedInsights } from '../components/AutomatedInsights';
import { MonthlyVolumeChart } from '../charts/MonthlyVolumeChart';
import { MonthlyValueChart } from '../charts/MonthlyValueChart';
import { PaymentDistributionChart } from '../charts/PaymentDistributionChart';
import { PaymentSuccessRateChart } from '../charts/PaymentSuccessRateChart';
import { FailureReasonsChart } from '../charts/FailureReasonsChart';
import { StatusPieChart } from '../charts/StatusPieChart';
import { TopMerchantsChart } from '../charts/TopMerchantsChart';
import { PeakHoursChart } from '../charts/PeakHoursChart';
import { PeakDaysChart } from '../charts/PeakDaysChart';

import {
  CreditCard,
  CheckCircle,
  XCircle,
  Percent,
  AlertTriangle,
  IndianRupee,
  BadgeDollarSign,
  TrendingUp,
  Users,
  Award
} from 'lucide-react';

interface DashboardPageProps {
  kpis: KPIResponse | null;
  insights: AutomatedInsight[];
  monthlyData: MonthlyTrendData[];
  paymentMethodData: PaymentMethodData[];
  failureData: FailureReasonData[];
  merchantsData: any[];
  hourlyData: HourlyTrendData[];
  daysData: DayOfWeekData[];
  isLoading: boolean;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  kpis,
  insights,
  monthlyData,
  paymentMethodData,
  failureData,
  merchantsData,
  hourlyData,
  daysData,
  isLoading
}) => {
  if (isLoading || !kpis) {
    return (
      <div className="py-20 flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-fintech-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          Aggregating Real-Time Payment Analytics from Database...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Executive Payment Analytics Dashboard
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time transaction volume, settlement revenues, and conversion analytics
          </p>
        </div>
      </div>

      {/* 10 Executive KPI Cards (Section 32) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* KPI 1: Total Transactions */}
        <KpiCard
          title="Total Transactions"
          value={kpis.total_transactions.toLocaleString()}
          subtitle="Processed volume"
          icon={CreditCard}
          variant="blue"
        />

        {/* KPI 2: Successful Transactions */}
        <KpiCard
          title="Successful Txs"
          value={kpis.successful_transactions.toLocaleString()}
          subtitle="Settled payments"
          icon={CheckCircle}
          variant="emerald"
        />

        {/* KPI 3: Failed Transactions */}
        <KpiCard
          title="Failed Txs"
          value={kpis.failed_transactions.toLocaleString()}
          subtitle="Declined attempts"
          icon={XCircle}
          variant="rose"
        />

        {/* KPI 4: Success Rate */}
        <KpiCard
          title="Success Rate"
          value={`${kpis.success_rate}%`}
          subtitle="Conversion efficiency"
          icon={Percent}
          variant="emerald"
          trend={{ value: `${kpis.success_rate}%`, isPositive: kpis.success_rate >= 80 }}
        />

        {/* KPI 5: Failure Rate */}
        <KpiCard
          title="Failure Rate"
          value={`${kpis.failure_rate}%`}
          subtitle="Drop-off percentage"
          icon={AlertTriangle}
          variant="rose"
        />

        {/* KPI 6: Total Transaction Value */}
        <KpiCard
          title="Total Gross Value"
          value={`₹${(kpis.total_transaction_value / 100000).toFixed(2)}L`}
          subtitle={`₹${Number(kpis.total_transaction_value).toLocaleString('en-IN')}`}
          icon={IndianRupee}
          variant="indigo"
        />

        {/* KPI 7: Successful Value */}
        <KpiCard
          title="Settled Value"
          value={`₹${(kpis.successful_transaction_value / 100000).toFixed(2)}L`}
          subtitle={`₹${Number(kpis.successful_transaction_value).toLocaleString('en-IN')}`}
          icon={BadgeDollarSign}
          variant="emerald"
        />

        {/* KPI 8: Average Transaction Value */}
        <KpiCard
          title="Average Ticket Size"
          value={`₹${Math.round(kpis.average_transaction_value).toLocaleString('en-IN')}`}
          subtitle="Avg per transaction"
          icon={TrendingUp}
          variant="purple"
        />

        {/* KPI 9: Active Customers */}
        <KpiCard
          title="Active Customers"
          value={kpis.active_customers.toLocaleString()}
          subtitle={`${((kpis.active_customers / (kpis.total_customers || 1)) * 100).toFixed(0)}% of userbase`}
          icon={Users}
          variant="blue"
        />

        {/* KPI 10: High-Value Customers */}
        <KpiCard
          title="High-Value Patrons"
          value={kpis.high_value_customers.toLocaleString()}
          subtitle="Spend > ₹10,000"
          icon={Award}
          variant="amber"
        />
      </div>

      {/* Automated Dynamic Insights (Section 57) */}
      <AutomatedInsights insights={insights} />

      {/* Primary Visualizations Grid (Section 33) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Chart 1: Monthly Transaction Volume */}
        <MonthlyVolumeChart data={monthlyData} />

        {/* Chart 2: Monthly Transaction Value */}
        <MonthlyValueChart data={monthlyData} />

        {/* Chart 3: Payment Method Distribution */}
        <PaymentDistributionChart data={paymentMethodData} />

        {/* Chart 4: Payment Method Success Rate */}
        <PaymentSuccessRateChart data={paymentMethodData} />

        {/* Chart 5: Failure Reasons Donut */}
        <FailureReasonsChart data={failureData} />

        {/* Chart 9: Success vs Failed Status */}
        <StatusPieChart
          successful={kpis.successful_transactions}
          failed={kpis.failed_transactions}
        />

        {/* Chart 6: Top Merchants */}
        <TopMerchantsChart data={merchantsData} />

        {/* Chart 10: Peak Transaction Hours */}
        <PeakHoursChart data={hourlyData} />

        {/* Chart 11: Peak Transaction Days */}
        <div className="lg:col-span-2">
          <PeakDaysChart data={daysData} />
        </div>
      </div>
    </div>
  );
};
