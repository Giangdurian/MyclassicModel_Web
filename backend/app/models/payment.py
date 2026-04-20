from sqlalchemy import Column, Integer, String, Date, Numeric, ForeignKey
from sqlalchemy.orm import relationship
from app.models import Base


class Payment(Base):
    __tablename__ = "payments"

    customerNumber = Column(
        Integer, ForeignKey("customers.customerNumber"), primary_key=True
    )
    checkNumber = Column(String(50), primary_key=True)
    paymentDate = Column(Date, nullable=False)
    amount = Column(Numeric(10, 2), nullable=False)

    customer = relationship("Customer", back_populates="payments", lazy="selectin")
