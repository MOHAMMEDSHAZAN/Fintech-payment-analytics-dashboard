from pydantic import BaseModel, ConfigDict
from typing import Optional

class MerchantBase(BaseModel):
    merchant_name: str
    merchant_category: str
    city: Optional[str] = None

class MerchantCreate(MerchantBase):
    merchant_id: int

class MerchantResponse(MerchantBase):
    merchant_id: int
    model_config = ConfigDict(from_attributes=True)

class MerchantDetailResponse(MerchantResponse):
    transaction_volume: int = 0
    successful_transactions: int = 0
    failed_transactions: int = 0
    success_rate: float = 0.0
    failure_rate: float = 0.0
    transaction_value: float = 0.0
    successful_transaction_value: float = 0.0
    average_transaction_value: float = 0.0
    top_customers: list[dict] = []
    failure_reasons: list[dict] = []
