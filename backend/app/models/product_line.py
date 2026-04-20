from sqlalchemy import Column, String, Text, LargeBinary
from sqlalchemy.orm import relationship
from app.models import Base


class ProductLine(Base):
    __tablename__ = "productlines"

    productLine = Column(String(50), primary_key=True)
    textDescription = Column(String(4000), nullable=True)
    htmlDescription = Column(Text, nullable=True)
    image = Column(LargeBinary, nullable=True)

    products = relationship(
        "Product", back_populates="productLineRef", lazy="selectin"
    )
