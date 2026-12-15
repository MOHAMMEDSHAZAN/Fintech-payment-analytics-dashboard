import React, { useState, useEffect } from 'react';
import { useTheme } from './hooks/useTheme';
import { Navbar } from './components/Navbar';
import { Sidebar, NavTab } from './components/Sidebar';
import { FilterBar } from './components/FilterBar';

import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { CustomersPage } from './pages/CustomersPage';
import { MerchantsPage } from './pages/MerchantsPage';
import { PaymentMethodsPage } from './pages/PaymentMethodsPage';
import { RiskAnalysisPage } from './pages/RiskAnalysisPage';
import { AnalyticsDeepDivePage } from './pages/AnalyticsDeepDivePage';
import { SettingsPage } from './pages/SettingsPage';

import {
  KPIResponse,
  AutomatedInsight,
  MonthlyTrendData,
  PaymentMethodData,
  FailureReasonData,
  HourlyTrendData,
  DayOfWeekData,
  RiskSummary,
  FilterOptions,
  FilterState
} from './types';
import { api } from './services/api';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [dbStatus, setDbStatus] = useState<any>(null);

  // Global Filter State (Section 34)
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    date_from: '',
    date_to: '',
    city: '',
    merchant_id: '',
    category: '',
    payment_method: '',
    status: '',
    failure_reason: ''
  });

  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null);

  // Analytics Data States
  const [kpis, setKpis] = useState<KPIResponse | null>(null);
  const [insights, setInsights] = useState<AutomatedInsight[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyTrendData[]>([]);
  const [paymentMethodData, setPaymentMethodData] = useState<PaymentMethodData[]>([]);
  const [failureData, setFailureData] = useState<FailureReasonData[]>([]);
  const [merchantsData, setMerchantsData] = useState<any[]>([]);
  const [hourlyData, setHourlyData] = useState<HourlyTrendData[]>([]);
  const [daysData, setDaysData] = useState<DayOfWeekData[]>([]);
  const [riskSummary, setRiskSummary] = useState<RiskSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch Filter Options & DB Status on Mount
  useEffect(() => {
    const initApp = async () => {
      try {
        const [optRes, statusRes] = await Promise.all([
          api.getFilterOptions(),
          api.getSystemStatus()
        ]);
        setFilterOptions(optRes);
        setDbStatus(statusRes.database);
      } catch (err) {
        console.error('App init error:', err);
      }
    };
    initApp();
  }, []);

  // Fetch Dashboard & Analytics Data whenever filters change
  const fetchDashboardData = async () => {
    setIsRefreshing(true);
    try {
      const [
        kpiRes,
        insRes,
        monthRes,
        pmRes,
        failRes,
        merchRes,
        hourRes,
        dayRes,
        riskRes
      ] = await Promise.all([
        api.getKPIs(filters),
        api.getInsights(),
        api.getMonthlyAnalytics(filters),
        api.getPaymentMethodsAnalytics(filters),
        api.getFailureAnalytics(filters),
        api.getMerchantsAnalytics(10, filters.category || undefined, filters.city || undefined),
        api.getHourlyAnalytics(),
        api.getDayOfWeekAnalytics(),
        api.getRiskSummary()
      ]);

      setKpis(kpiRes);
      setInsights(insRes);
      setMonthlyData(monthRes);
      setPaymentMethodData(pmRes);
      setFailureData(failRes);
      setMerchantsData(merchRes);
      setHourlyData(hourRes);
      setDaysData(dayRes);
      setRiskSummary(riskRes);
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
    } finally {
      setIsRefreshing(false);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [filters]);

  const handleClearFilters = () => {
    setFilters({
      search: '',
      date_from: '',
      date_to: '',
      city: '',
      merchant_id: '',
      category: '',
      payment_method: '',
      status: '',
      failure_reason: ''
    });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100 font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        anomaliesCount={riskSummary?.total_flagged_transactions || 0}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <Navbar
          theme={theme}
          toggleTheme={toggleTheme}
          onRefresh={fetchDashboardData}
          isRefreshing={isRefreshing}
          dbStatus={dbStatus}
          globalSearch={filters.search}
          setGlobalSearch={(val) => {
            setFilters(prev => ({ ...prev, search: val }));
            if (currentTab !== 'transactions') {
              setCurrentTab('transactions');
            }
          }}
        />

        {/* Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {currentTab === 'dashboard' && (
            <>
              {/* Interactive Filter Bar */}
              <FilterBar
                filters={filters}
                setFilters={setFilters}
                filterOptions={filterOptions}
                onClear={handleClearFilters}
              />
              <DashboardPage
                kpis={kpis}
                insights={insights}
                monthlyData={monthlyData}
                paymentMethodData={paymentMethodData}
                failureData={failureData}
                merchantsData={merchantsData}
                hourlyData={hourlyData}
                daysData={daysData}
                isLoading={isLoading}
              />
            </>
          )}

          {currentTab === 'transactions' && (
            <TransactionsPage
              filters={filters}
              setFilters={setFilters}
              filterOptions={filterOptions}
              onClearFilters={handleClearFilters}
            />
          )}

          {currentTab === 'customers' && <CustomersPage />}

          {currentTab === 'merchants' && <MerchantsPage />}

          {currentTab === 'payment_methods' && (
            <PaymentMethodsPage
              data={paymentMethodData}
              failureData={failureData}
              isLoading={isLoading}
            />
          )}

          {currentTab === 'risk' && <RiskAnalysisPage />}

          {currentTab === 'analytics' && <AnalyticsDeepDivePage />}

          {currentTab === 'settings' && (
            <SettingsPage theme={theme} toggleTheme={toggleTheme} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
