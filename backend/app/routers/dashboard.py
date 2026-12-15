from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database import get_db
from app.services.kpi_service import KPIService
from app.schemas.analytics import KPIResponse, AutomatedInsightItem
from typing import Optional, List

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("/kpis", response_model=KPIResponse)
def get_dashboard_kpis(
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    city: Optional[str] = Query(None),
    merchant_id: Optional[int] = Query(None),
    category: Optional[str] = Query(None),
    payment_method: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    failure_reason: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """Retrieve executive level KPIs with conditional dynamic filtering."""
    return KPIService.get_kpis(
        db,
        date_from=date_from,
        date_to=date_to,
        city=city,
        merchant_id=merchant_id,
        category=category,
        payment_method=payment_method,
        status=status,
        failure_reason=failure_reason
    )

@router.get("/insights", response_model=List[AutomatedInsightItem])
def get_dashboard_insights(db: Session = Depends(get_db)):
    """Retrieve database-derived automated business intelligence insights."""
    return KPIService.get_automated_insights(db)

@router.get("/filter-options")
def get_filter_options(db: Session = Depends(get_db)):
    """Retrieve dropdown options for dynamic dashboard filtering."""
    cities = [r[0] for r in db.execute(text("SELECT DISTINCT city FROM customers WHERE city IS NOT NULL ORDER BY city;")).all()]
    merchants = [dict(r) for r in db.execute(text("SELECT merchant_id, merchant_name, merchant_category FROM merchants ORDER BY merchant_name;")).mappings().all()]
    categories = [r[0] for r in db.execute(text("SELECT DISTINCT merchant_category FROM merchants WHERE merchant_category IS NOT NULL ORDER BY merchant_category;")).all()]
    payment_methods = ["UPI", "Credit Card", "Debit Card", "Net Banking"]
    statuses = ["Success", "Failed"]
    failure_reasons = [r[0] for r in db.execute(text("SELECT DISTINCT failure_reason FROM transactions WHERE failure_reason IS NOT NULL ORDER BY failure_reason;")).all()]

    return {
        "cities": cities,
        "merchants": merchants,
        "categories": categories,
        "payment_methods": payment_methods,
        "statuses": statuses,
        "failure_reasons": failure_reasons
    }
