from app.schemas.common import PaginationParams, PaginatedResponse
from app.schemas.customer import CustomerOut, CustomerDetailOut, CustomerSearchParams
from app.schemas.order import OrderOut, OrderDetailItemOut, OrderSearchParams
from app.schemas.product import ProductOut, ProductSearchParams
from app.schemas.statistics import (
    DashboardStats,
    RevenueByTimeItem,
    RevenueByCustomerItem,
    RevenueByProductItem,
    RevenueByCountryItem,
    OrdersByStatusItem,
)
