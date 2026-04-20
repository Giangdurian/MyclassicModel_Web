from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


from app.models.customer import Customer
from app.models.order import Order
from app.models.order_detail import OrderDetail
from app.models.product import Product
from app.models.product_line import ProductLine
from app.models.employee import Employee
from app.models.office import Office
from app.models.payment import Payment

__all__ = [
    "Base",
    "Customer",
    "Order",
    "OrderDetail",
    "Product",
    "ProductLine",
    "Employee",
    "Office",
    "Payment",
]
