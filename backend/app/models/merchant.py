from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship
from app.database import Base

class Merchant(Base):
    __tablename__ = "merchants"

    merchant_id = Column(Integer, primary_key=True, index=True)
    merchant_name = Column(String(100), nullable=False)
    merchant_category = Column(String(50), nullable=False, index=True)
    city = Column(String(50), nullable=True)

    transactions = relationship("Transaction", back_populates="merchant", cascade="all, delete-orphan")
