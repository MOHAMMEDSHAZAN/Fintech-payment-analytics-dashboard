from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database import get_db
from app.schemas.analytics import PaymentMethodItem
from typing import List

router = APIRouter(prefix="/api/payment-methods", tags=["Payment Methods"])

@router.get("", response_model=List[PaymentMethodItem])
def get_payment_methods(db: Session = Depends(get_db)):
    """Retrieve comparative metrics across UPI, Credit Card, Debit Card, and Net Banking."""
    query = text("""
        SELECT
            t.payment_method,
            COUNT(*) AS total_transactions,
            SUM(CASE WHEN t.transaction_status = 'Success' THEN 1 ELSE 0 END) AS successful_transactions,
            SUM(CASE WHEN t.transaction_status = 'Failed' THEN 1 ELSE 0 END) AS failed_transactions,
            COALESCE(SUM(t.amount), 0.0) AS total_transaction_value,
            COALESCE(SUM(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE 0 END), 0.0) AS successful_transaction_value,
            AVG(CASE WHEN t.transaction_status = 'Success' THEN t.amount ELSE NULL END) AS average_transaction_value
        FROM transactions t
        GROUP BY t.payment_method
        ORDER BY successful_transaction_value DESC;
    """)

    rows = db.execute(query).mappings().all()
    results = []
    for r in rows:
        vol = r["total_transactions"]
        succ = r["successful_transactions"]
        fail = r["failed_transactions"]
        s_rate = round((succ / vol * 100.0), 2) if vol > 0 else 0.0
        f_rate = round((fail / vol * 100.0), 2) if vol > 0 else 0.0

        results.append(PaymentMethodItem(
            payment_method=r["payment_method"],
            transaction_count=vol,
            successful_transactions=succ,
            failed_transactions=fail,
            success_rate=s_rate,
            failure_rate=f_rate,
            transaction_value=round(float(r["total_transaction_value"] or 0), 2),
            successful_transaction_value=round(float(r["successful_transaction_value"] or 0), 2),
            average_transaction_value=round(float(r["average_transaction_value"] or 0), 2)
        ))
    return results
