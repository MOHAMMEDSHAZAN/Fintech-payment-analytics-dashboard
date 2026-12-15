from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.merchant_service import MerchantService
from typing import Optional

router = APIRouter(prefix="/api/merchants", tags=["Merchants"])

@router.get("")
def get_merchants(
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    city: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """Retrieve merchants with volume, success rates, failure rates, and settlement revenue."""
    return MerchantService.get_merchants(db, search=search, category=category, city=city)

@router.get("/{id}")
def get_merchant_detail(id: int, db: Session = Depends(get_db)):
    """Retrieve merchant details including failure reasons and top spending patrons."""
    merch = MerchantService.get_merchant_by_id(db, id)
    if not merch:
        raise HTTPException(status_code=404, detail=f"Merchant with ID {id} not found")
    return merch
