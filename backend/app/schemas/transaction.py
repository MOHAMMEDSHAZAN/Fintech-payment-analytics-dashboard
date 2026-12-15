from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator
from datetime import datetime
from typing import Optional, Literal

PaymentMethodType = Literal["UPI", "Credit Card", "Debit Card", "Net Banking"]
TransactionStatusType = Literal["Success", "Failed"]

class TransactionBase(BaseModel):
    customer_id: int = Field(gt=0, description="Valid Customer ID")
    merchant_id: int = Field(gt=0, description="Valid Merchant ID")
    transaction_date: datetime
    amount: float = Field(gt=0, description="Amount must be greater than 0")
    payment_method: PaymentMethodType
    transaction_status: TransactionStatusType
    failure_reason: Optional[str] = None

    @model_validator(mode="after")
    def validate_status_and_failure_reason(self):
        if self.transaction_status == "Failed":
            if not self.failure_reason or not self.failure_reason.strip():
                raise ValueError("Failure reason is mandatory for failed transactions")
        elif self.transaction_status == "Success":
            if self.failure_reason is not None and self.failure_reason != "":
                # Normalize to None for successful transactions
                self.failure_reason = None
        return self

class TransactionCreate(TransactionBase):
    transaction_id: int = Field(gt=0)

class TransactionResponse(TransactionBase):
    transaction_id: int
    customer_name: Optional[str] = None
    merchant_name: Optional[str] = None
    merchant_category: Optional[str] = None
    city: Optional[str] = None
    suspicious_flag: int = 0
    suspicious_reason: str = "Normal"

    model_config = ConfigDict(from_attributes=True)

class PaginatedTransactionsResponse(BaseModel):
    items: list[TransactionResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
