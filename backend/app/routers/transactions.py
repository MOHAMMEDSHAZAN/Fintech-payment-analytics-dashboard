from fastapi import APIRouter, Depends, Query, HTTPException, Response
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.transaction_service import TransactionService
from app.schemas.transaction import PaginatedTransactionsResponse
from typing import Optional

router = APIRouter(prefix="/api/transactions", tags=["Transactions"])

@router.get("", response_model=PaginatedTransactionsResponse)
def get_transactions(
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=200),
    sort_by: str = Query("transaction_date"),
    sort_order: str = Query("desc"),
    search: Optional[str] = Query(None),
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
    """Retrieve paginated, sortable, and filtered payment transactions."""
    return TransactionService.get_transactions(
        db,
        page=page,
        page_size=page_size,
        sort_by=sort_by,
        sort_order=sort_order,
        search=search,
        date_from=date_from,
        date_to=date_to,
        city=city,
        merchant_id=merchant_id,
        category=category,
        payment_method=payment_method,
        status=status,
        failure_reason=failure_reason
    )

@router.get("/export/csv")
def export_transactions_csv(
    search: Optional[str] = Query(None),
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
    """Export filtered transaction records as downloadable CSV format."""
    csv_data = TransactionService.export_csv(
        db,
        search=search,
        date_from=date_from,
        date_to=date_to,
        city=city,
        merchant_id=merchant_id,
        category=category,
        payment_method=payment_method,
        status=status,
        failure_reason=failure_reason
    )
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=fintech_transactions.csv"}
    )

@router.get("/{id}")
def get_transaction_detail(id: int, db: Session = Depends(get_db)):
    """Retrieve single transaction metadata and relationship attributes."""
    tx = TransactionService.get_transaction_by_id(db, id)
    if not tx:
        raise HTTPException(status_code=404, detail=f"Transaction with ID {id} not found")
    return tx
