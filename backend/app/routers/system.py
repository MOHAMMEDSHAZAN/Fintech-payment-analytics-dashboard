from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database import get_db, get_db_status

router = APIRouter(prefix="/api/system", tags=["System"])

@router.get("/status")
def get_system_status():
    """Check backend operational health and database connection details."""
    db_status = get_db_status()
    return {
        "status": "healthy",
        "service": "FinTech Payment Analytics Backend",
        "version": "1.0.0",
        "database": db_status
    }

@router.get("/tables")
def get_table_counts(db: Session = Depends(get_db)):
    """Retrieve row counts for core analytical tables."""
    cust_count = db.execute(text("SELECT COUNT(*) FROM customers;")).scalar() or 0
    merch_count = db.execute(text("SELECT COUNT(*) FROM merchants;")).scalar() or 0
    tx_count = db.execute(text("SELECT COUNT(*) FROM transactions;")).scalar() or 0

    return {
        "customers": cust_count,
        "merchants": merch_count,
        "transactions": tx_count
    }
