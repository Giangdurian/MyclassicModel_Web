from sqlalchemy import Column, Integer, String, Numeric, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.models import Base


class Product(Base):
    __tablename__ = "products"

    productCode = Column(String(15), primary_key=True)
    productName = Column(String(70), nullable=False)
    productLine = Column(
        String(50), ForeignKey("productlines.productLine"), nullable=False
    )
    productScale = Column(String(10), nullable=False)
    productVendor = Column(String(50), nullable=False)
    productDescription = Column(Text, nullable=False)
    quantityInStock = Column(Integer, nullable=False)
    buyPrice = Column(Numeric(10, 2), nullable=False)
    MSRP = Column(Numeric(10, 2), nullable=False)

    productLineRef = relationship(
        "ProductLine", back_populates="products", lazy="selectin"
    )
    orderDetails = relationship(
        "OrderDetail", back_populates="product", lazy="selectin"
    )
