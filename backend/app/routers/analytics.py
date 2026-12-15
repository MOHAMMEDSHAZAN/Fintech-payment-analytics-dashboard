from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database import get_db
from app.analytics.sql_queries import *
from app.analytics.metrics import get_dialect_expressions, build_filter_clauses
from app.schemas.analytics import (
    MonthlyTrendItem,
    DailyTrendItem,
    HourlyTrendItem,
    DayOfWeekItem,
    PaymentMethodItem,
    FailureReasonItem
)
from typing import Optional, List

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

@router.get("/monthly", response_model=List[MonthlyTrendItem])
def get_monthly_analytics(
    city: Optional[str] = Query(None),
    merchant_id: Optional[int] = Query(None),
    category: Optional[str] = Query(None),
    payment_method: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """Retrieve monthly transaction count and gross value trends."""
    exprs = get_dialect_expressions()
    filter_str, params = build_filter_clauses(
        city=city,
        merchant_id=merchant_id,
        category=category,
        payment_method=payment_method,
        status=status
    )
    query = text(SQL_MONTHLY_TREND.format(date_expr=exprs["date_expr"], filters=filter_str))
    rows = db.execute(query, params).mappings().all()

    items = []
    for r in rows:
        vol = r["transaction_count"]
        succ = r["successful_transactions"]
        s_rate = round((succ / vol * 100.0), 2) if vol > 0 else 0.0
        items.append(MonthlyTrendItem(
            month=str(r["month_label"]),
            transaction_count=vol,
            successful_transactions=succ,
            failed_transactions=r["failed_transactions"],
            transaction_value=round(float(r["transaction_value"] or 0), 2),
            successful_transaction_value=round(float(r["successful_transaction_value"] or 0), 2),
            success_rate=s_rate
        ))
    return items

@router.get("/payment-methods", response_model=List[PaymentMethodItem])
def get_payment_methods_analytics(
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    city: Optional[str] = Query(None),
    merchant_id: Optional[int] = Query(None),
    category: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """Retrieve payment method distribution and success rates with active filters."""
    filter_str, params = build_filter_clauses(
        date_from=date_from,
        date_to=date_to,
        city=city,
        merchant_id=merchant_id,
        category=category
    )
    query = text(SQL_PAYMENT_METHODS.format(filters=filter_str))
    rows = db.execute(query, params).mappings().all()

    items = []
    for r in rows:
        vol = r["transaction_count"]
        succ = r["successful_transactions"]
        fail = r["failed_transactions"]
        s_rate = round((succ / vol * 100.0), 2) if vol > 0 else 0.0
        f_rate = round((fail / vol * 100.0), 2) if vol > 0 else 0.0
        items.append(PaymentMethodItem(
            payment_method=r["payment_method"],
            transaction_count=vol,
            successful_transactions=succ,
            failed_transactions=fail,
            success_rate=s_rate,
            failure_rate=f_rate,
            transaction_value=round(float(r["transaction_value"] or 0), 2),
            successful_transaction_value=round(float(r["successful_transaction_value"] or 0), 2),
            average_transaction_value=round(float(r["avg_successful_value"] or 0), 2)
        ))
    return items

@router.get("/merchants")
def get_merchants_analytics(
    limit: int = Query(10, ge=1, le=50),
    category: Optional[str] = Query(None),
    city: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """Retrieve top performing merchants with volume, value, and average ticket size."""
    filter_str, params = build_filter_clauses(category=category, city=city)
    query = text(SQL_TOP_MERCHANTS.format(filters=filter_str))
    rows = db.execute(query, params).mappings().all()

    results = []
    for r in rows[:limit]:
        vol = r["transaction_count"]
        succ = r["successful_transactions"]
        fail = r["failed_transactions"]
        s_rate = round((succ / vol * 100.0), 2) if vol > 0 else 0.0
        results.append({
            "merchant_id": r["merchant_id"],
            "merchant_name": r["merchant_name"],
            "merchant_category": r["merchant_category"],
            "city": r["city"],
            "transaction_count": vol,
            "successful_transactions": succ,
            "failed_transactions": fail,
            "success_rate": s_rate,
            "total_transaction_value": round(float(r["total_transaction_value"] or 0), 2),
            "successful_transaction_value": round(float(r["successful_transaction_value"] or 0), 2),
            "average_transaction_value": round(float(r["avg_transaction_value"] or 0), 2)
        })
    return results

@router.get("/customers")
def get_customers_analytics(
    limit: int = Query(10, ge=1, le=50),
    city: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """Retrieve top spender customer analysis."""
    filter_str, params = build_filter_clauses(city=city)
    query = text(SQL_CUSTOMER_ANALYTICS.format(filters=filter_str))
    rows = db.execute(query, params).mappings().all()

    results = []
    for r in rows[:limit]:
        results.append({
            "customer_id": r["customer_id"],
            "customer_name": r["customer_name"],
            "city": r["city"],
            "signup_date": str(r["signup_date"]),
            "total_transactions": r["total_transactions"],
            "successful_transactions": r["successful_transactions"],
            "failed_transactions": r["failed_transactions"],
            "total_spending": round(float(r["total_spending"] or 0), 2),
            "successful_spending": round(float(r["successful_spending"] or 0), 2),
            "average_spending_value": round(float(r["average_spending_value"] or 0), 2)
        })
    return results

@router.get("/failures", response_model=List[FailureReasonItem])
def get_failure_analytics(
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    payment_method: Optional[str] = Query(None),
    merchant_id: Optional[int] = Query(None),
    category: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """Analyze transaction decline reasons and financial impact."""
    filter_str, params = build_filter_clauses(
        date_from=date_from,
        date_to=date_to,
        payment_method=payment_method,
        merchant_id=merchant_id,
        category=category
    )
    query = text(SQL_FAILURE_REASONS.format(filters=filter_str))
    rows = db.execute(query, params).mappings().all()

    total_failures = sum(r["failure_count"] for r in rows) if rows else 0
    items = []
    for r in rows:
        cnt = r["failure_count"]
        pct = round((cnt / total_failures * 100.0), 2) if total_failures > 0 else 0.0
        items.append(FailureReasonItem(
            failure_reason=r["failure_reason"] or "Unspecified Decline",
            failure_count=cnt,
            failed_amount=round(float(r["failed_amount"] or 0), 2),
            percentage_of_total=pct
        ))
    return items

@router.get("/hourly", response_model=List[HourlyTrendItem])
def get_hourly_analytics(db: Session = Depends(get_db)):
    """Analyze concurrency across all 24 hours of the day."""
    exprs = get_dialect_expressions()
    query = text(SQL_PEAK_HOURS.format(hour_expr=exprs["hour_expr"], filters=""))
    rows = db.execute(query).mappings().all()

    items = []
    for r in rows:
        items.append(HourlyTrendItem(
            hour=int(r["tx_hour"] or 0),
            transaction_volume=r["transaction_volume"],
            successful_transactions=r["successful_transactions"],
            failed_transactions=r["failed_transactions"],
            transaction_value=round(float(r["transaction_value"] or 0), 2),
            average_transaction_value=round(float(r["avg_transaction_value"] or 0), 2)
        ))
    return items

@router.get("/daily", response_model=List[DailyTrendItem])
def get_daily_analytics(
    limit: int = Query(30, ge=7, le=90),
    db: Session = Depends(get_db)
):
    """Retrieve daily volume and revenue progression."""
    query = text("""
        SELECT
            DATE(transaction_date) AS tx_date,
            COUNT(*) AS cnt,
            SUM(CASE WHEN transaction_status = 'Success' THEN 1 ELSE 0 END) AS succ,
            SUM(CASE WHEN transaction_status = 'Failed' THEN 1 ELSE 0 END) AS fail,
            COALESCE(SUM(amount), 0.0) AS val,
            COALESCE(SUM(CASE WHEN transaction_status = 'Success' THEN amount ELSE 0 END), 0.0) AS s_val
        FROM transactions
        GROUP BY DATE(transaction_date)
        ORDER BY tx_date DESC
        LIMIT :limit;
    """)
    rows = db.execute(query, {"limit": limit}).mappings().all()
    # Return chronologically
    return [
        DailyTrendItem(
            date=str(r["tx_date"]),
            transaction_count=r["cnt"],
            successful_transactions=r["succ"],
            failed_transactions=r["fail"],
            transaction_value=round(float(r["val"] or 0), 2),
            successful_transaction_value=round(float(r["s_val"] or 0), 2)
        )
        for r in reversed(rows)
    ]

@router.get("/days-of-week", response_model=List[DayOfWeekItem])
def get_days_of_week_analytics(db: Session = Depends(get_db)):
    """Analyze weekly distribution (Monday - Sunday)."""
    exprs = get_dialect_expressions()
    query = text(SQL_PEAK_DAYS.format(day_expr=exprs["day_expr"], filters=""))
    rows = db.execute(query).mappings().all()

    days_order = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    indexed = {r["day_identifier"]: r for r in rows}

    items = []
    for idx, dname in enumerate(days_order, start=1):
        if dname in indexed:
            r = indexed[dname]
            items.append(DayOfWeekItem(
                day_name=dname,
                day_num=idx,
                transaction_count=r["transaction_count"],
                successful_transactions=r["successful_transactions"],
                transaction_value=round(float(r["transaction_value"] or 0), 2)
            ))
        else:
            items.append(DayOfWeekItem(
                day_name=dname,
                day_num=idx,
                transaction_count=0,
                successful_transactions=0,
                transaction_value=0.0
            ))
    return items
