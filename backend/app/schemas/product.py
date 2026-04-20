from pydantic import BaseModel
from typing import Optional
from decimal import Decimal


class ProductSearchParams(BaseModel):
    search: Optional[str] = None
    product_line: Optional[str] = None
    vendor: Optional[str] = None


class ProductOut(BaseModel):
    productCode: str
    productName: str
    productLine: str
    productScale: str
    productVendor: str
    quantityInStock: int
    buyPrice: Decimal
    MSRP: Decimal

    class Config:
        from_attributes = True
