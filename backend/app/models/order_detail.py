from sqlalchemy import Column, Integer, String, Numeric, SmallInteger, ForeignKey
from sqlalchemy.orm import relationship
from app.models import Base


class OrderDetail(Base):
    __tablename__ = "orderdetails"

    orderNumber = Column(
        Integer, ForeignKey("orders.orderNumber"), primary_key=True
    )
    productCode = Column(
        String(15), ForeignKey("products.productCode"), primary_key=True
    )
    quantityOrdered = Column(Integer, nullable=False)
    priceEach = Column(Numeric(10, 2), nullable=False)
    orderLineNumber = Column(SmallInteger, nullable=False)

    order = relationship("Order", back_populates="orderDetails", lazy="selectin")
    product = relationship("Product", back_populates="orderDetails", lazy="selectin")
