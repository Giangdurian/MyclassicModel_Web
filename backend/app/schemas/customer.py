from pydantic import BaseModel
from typing import Optional, List
from datetime import date
from decimal import Decimal


class CustomerSearchParams(BaseModel):
    search: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None


class PaymentOut(BaseModel):
    checkNumber: str
    paymentDate: date
    amount: Decimal

    class Config:
        from_attributes = True


class CustomerOrderSummary(BaseModel):
    orderNumber: int
    orderDate: date
    status: str
    total: Optional[Decimal] = None

    class Config:
        from_attributes = True


class CustomerOut(BaseModel):
    customerNumber: int
    customerName: str
    contactLastName: str
    contactFirstName: str
    phone: str
    city: str
    country: str
    creditLimit: Optional[Decimal] = None

    class Config:
        from_attributes = True


class CustomerDetailOut(CustomerOut):
    addressLine1: str
    addressLine2: Optional[str] = None
    state: Optional[str] = None
    postalCode: Optional[str] = None
    salesRepName: Optional[str] = None
    orders: List[CustomerOrderSummary] = []
    payments: List[PaymentOut] = []

    class Config:
        from_attributes = True
