from pydantic import BaseModel
from typing import Optional, List
from datetime import date
from decimal import Decimal


class OrderSearchParams(BaseModel):
    search: Optional[str] = None
    status: Optional[str] = None
    customer_id: Optional[int] = None
    date_from: Optional[date] = None
    date_to: Optional[date] = None


class OrderDetailItemOut(BaseModel):
    productCode: str
    productName: Optional[str] = None
    quantityOrdered: int
    priceEach: Decimal
    orderLineNumber: int
    lineTotal: Optional[Decimal] = None

    class Config:
        from_attributes = True


class OrderOut(BaseModel):
    orderNumber: int
    orderDate: date
    requiredDate: date
    shippedDate: Optional[date] = None
    status: str
    comments: Optional[str] = None
    customerNumber: int
    customerName: Optional[str] = None
    orderTotal: Optional[Decimal] = None
    details: List[OrderDetailItemOut] = []

    class Config:
        from_attributes = True
