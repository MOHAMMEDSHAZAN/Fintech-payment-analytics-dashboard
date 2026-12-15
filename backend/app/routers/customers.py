from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.customer_service import CustomerService
from typing import Optional

router = APIRouter(prefix="/api/customers", tags=["Customers"])

@router.get("")
def get_customers(
    search: Optional[str] = Query(None),
    city: Optional[str] = Query(None),
    segment: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """Retrieve all customers with portfolio aggregations, status, and spending segments."""
    return CustomerService.get_customers(db, search=search, city=city, segment=segment)

@router.get("/{id}")
def get_customer_detail(id: int, db: Session = Depends(get_db)):
    """Retrieve detailed analytics for an individual customer."""
    cust = CustomerService.get_customer_by_id(db, id)
    if not cust:
        raise HTTPException(status_code=404, detail=f"Customer with ID {id} not found")
    return cust
