from pydantic import BaseModel, ConfigDict
from datetime import date
from typing import Optional

class CustomerBase(BaseModel):
    customer_name: str
    city: Optional[str] = None
    signup_date: date

class CustomerCreate(CustomerBase):
    customer_id: int

class CustomerResponse(CustomerBase):
    customer_id: int
    model_config = ConfigDict(from_attributes=True)

class CustomerDetailResponse(CustomerResponse):
    total_transactions: int = 0
    successful_transactions: int = 0
    failed_transactions: int = 0
    total_spending: float = 0.0
    successful_spending: float = 0.0
    average_transaction_value: float = 0.0
    favorite_merchant: Optional[str] = None
    payment_methods_used: list[str] = []
    status: str = "Active"
    segment: str = "Medium Value"
