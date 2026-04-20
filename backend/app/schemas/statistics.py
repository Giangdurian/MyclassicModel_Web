from pydantic import BaseModel
from typing import Optional, List
from decimal import Decimal


class DashboardStats(BaseModel):
    totalRevenue: Decimal
    totalOrders: int
    totalCustomers: int
    totalProducts: int


class RevenueByTimeItem(BaseModel):
    period: str
    revenue: Decimal
    orderCount: int


class RevenueByCustomerItem(BaseModel):
    customerNumber: int
    customerName: str
    revenue: Decimal
    orderCount: int


class RevenueByProductItem(BaseModel):
    productLine: str
    revenue: Decimal
    quantitySold: int


class RevenueByCountryItem(BaseModel):
    country: str
    revenue: Decimal
    customerCount: int


class OrdersByStatusItem(BaseModel):
    status: str
    count: int


class PivotDataItem(BaseModel):
    customerName: str
    country: str
    city: str
    orderDate: str
    orderYear: int
    orderMonth: int
    orderQuarter: str
    status: str
    productName: str
    productLine: str
    quantityOrdered: int
    priceEach: Decimal
    totalPrice: Decimal
