from sqlalchemy import Column, Integer, String, Date
from sqlalchemy.orm import relationship
from app.database import Base

class Customer(Base):
    __tablename__ = "customers"

    customer_id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String(100), nullable=False)
    city = Column(String(50), nullable=True, index=True)
    signup_date = Column(Date, nullable=False)

    transactions = relationship("Transaction", back_populates="customer", cascade="all, delete-orphan")
