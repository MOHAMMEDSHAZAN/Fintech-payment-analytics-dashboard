from sqlalchemy import Column, Integer, String, Numeric, DateTime, ForeignKey, Index
from sqlalchemy.orm import relationship
from app.database import Base

class Transaction(Base):
    __tablename__ = "transactions"

    transaction_id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.customer_id", ondelete="CASCADE"), nullable=False, index=True)
    merchant_id = Column(Integer, ForeignKey("merchants.merchant_id", ondelete="CASCADE"), nullable=False, index=True)
    transaction_date = Column(DateTime, nullable=False, index=True)
    amount = Column(Numeric(12, 2), nullable=False)
    payment_method = Column(String(30), nullable=False, index=True)
    transaction_status = Column(String(30), nullable=False, index=True)
    failure_reason = Column(String(100), nullable=True)

    customer = relationship("Customer", back_populates="transactions")
    merchant = relationship("Merchant", back_populates="transactions")

    __table_args__ = (
        Index("idx_tx_status_date", "transaction_status", "transaction_date"),
        Index("idx_tx_method_status", "payment_method", "transaction_status"),
    )
