from pydantic import BaseModel
from typing import Optional, List

class KPIResponse(BaseModel):
    total_transactions: int
    successful_transactions: int
    failed_transactions: int
    success_rate: float
    failure_rate: float
    total_transaction_value: float
    successful_transaction_value: float
    failed_transaction_value: float
    average_transaction_value: float
    active_customers: int
    high_value_customers: int
    total_customers: int
    total_merchants: int
    max_transaction_value: float
    min_transaction_value: float

class MonthlyTrendItem(BaseModel):
    month: str
    transaction_count: int
    successful_transactions: int
    failed_transactions: int
    transaction_value: float
    successful_transaction_value: float
    success_rate: float

class DailyTrendItem(BaseModel):
    date: str
    transaction_count: int
    successful_transactions: int
    failed_transactions: int
    transaction_value: float
    successful_transaction_value: float

class HourlyTrendItem(BaseModel):
    hour: int
    transaction_volume: int
    successful_transactions: int
    failed_transactions: int
    transaction_value: float
    average_transaction_value: float

class DayOfWeekItem(BaseModel):
    day_name: str
    day_num: int
    transaction_count: int
    successful_transactions: int
    transaction_value: float

class PaymentMethodItem(BaseModel):
    payment_method: str
    transaction_count: int
    successful_transactions: int
    failed_transactions: int
    success_rate: float
    failure_rate: float
    transaction_value: float
    successful_transaction_value: float
    average_transaction_value: float

class FailureReasonItem(BaseModel):
    failure_reason: str
    failure_count: int
    failed_amount: float
    percentage_of_total: float

class AutomatedInsightItem(BaseModel):
    id: str
    category: str
    title: str
    description: str
    metric: str
    type: str # 'positive', 'warning', 'info', 'highlight'

class RiskSummaryResponse(BaseModel):
    total_flagged_transactions: int
    high_value_anomalies: int
    rapid_succession_anomalies: int
    spend_spike_anomalies: int
    repeated_failures_anomalies: int
    high_risk_merchants_count: int
    high_risk_methods_count: int
