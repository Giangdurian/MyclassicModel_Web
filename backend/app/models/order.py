from sqlalchemy import Column, Integer, String, Date, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.models import Base


class Order(Base):
    __tablename__ = "orders"

    orderNumber = Column(Integer, primary_key=True, autoincrement=False)
    orderDate = Column(Date, nullable=False)
    requiredDate = Column(Date, nullable=False)
    shippedDate = Column(Date, nullable=True)
    status = Column(String(15), nullable=False)
    comments = Column(Text, nullable=True)
    customerNumber = Column(
        Integer, ForeignKey("customers.customerNumber"), nullable=False
    )

    customer = relationship("Customer", back_populates="orders", lazy="selectin")
    orderDetails = relationship("OrderDetail", back_populates="order", lazy="selectin")
