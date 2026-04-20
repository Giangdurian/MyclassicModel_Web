from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from app.models.customer import Customer
from app.models.order import Order
from app.models.order_detail import OrderDetail
from app.models.payment import Payment
from typing import Optional
import math


async def get_customers(
    db: AsyncSession,
    page: int = 1,
    page_size: int = 20,
    search: Optional[str] = None,
    country: Optional[str] = None,
    city: Optional[str] = None,
    sort_by: str = "customerNumber",
    sort_order: str = "asc",
):
    query = select(Customer)
    count_query = select(func.count(Customer.customerNumber))

    if search:
        search_filter = or_(
            Customer.customerName.ilike(f"%{search}%"),
            Customer.contactLastName.ilike(f"%{search}%"),
            Customer.contactFirstName.ilike(f"%{search}%"),
            Customer.phone.ilike(f"%{search}%"),
        )
        query = query.where(search_filter)
        count_query = count_query.where(search_filter)

    if country:
        query = query.where(Customer.country == country)
        count_query = count_query.where(Customer.country == country)

    if city:
        query = query.where(Customer.city.ilike(f"%{city}%"))
        count_query = count_query.where(Customer.city.ilike(f"%{city}%"))

    # Sort
    sort_col = getattr(Customer, sort_by, Customer.customerNumber)
    if sort_order == "desc":
        query = query.order_by(sort_col.desc())
    else:
        query = query.order_by(sort_col.asc())

    # Count total
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    customers = result.scalars().all()

    return {
        "items": customers,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": math.ceil(total / page_size) if page_size > 0 else 0,
    }


async def get_customer_detail(db: AsyncSession, customer_number: int):
    query = select(Customer).where(Customer.customerNumber == customer_number)
    result = await db.execute(query)
    customer = result.scalar_one_or_none()

    if not customer:
        return None

    # Get orders with totals
    orders_query = (
        select(
            Order.orderNumber,
            Order.orderDate,
            Order.status,
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("total"),
        )
        .join(OrderDetail, Order.orderNumber == OrderDetail.orderNumber)
        .where(Order.customerNumber == customer_number)
        .group_by(Order.orderNumber, Order.orderDate, Order.status)
        .order_by(Order.orderDate.desc())
    )
    orders_result = await db.execute(orders_query)
    orders = [
        {
            "orderNumber": row.orderNumber,
            "orderDate": row.orderDate,
            "status": row.status,
            "total": row.total,
        }
        for row in orders_result.all()
    ]

    # Get payments
    payments_query = (
        select(Payment)
        .where(Payment.customerNumber == customer_number)
        .order_by(Payment.paymentDate.desc())
    )
    payments_result = await db.execute(payments_query)
    payments = payments_result.scalars().all()

    # Sales rep name
    sales_rep_name = None
    if customer.salesRep:
        sales_rep_name = f"{customer.salesRep.firstName} {customer.salesRep.lastName}"

    return {
        "customerNumber": customer.customerNumber,
        "customerName": customer.customerName,
        "contactLastName": customer.contactLastName,
        "contactFirstName": customer.contactFirstName,
        "phone": customer.phone,
        "addressLine1": customer.addressLine1,
        "addressLine2": customer.addressLine2,
        "city": customer.city,
        "state": customer.state,
        "postalCode": customer.postalCode,
        "country": customer.country,
        "creditLimit": customer.creditLimit,
        "salesRepName": sales_rep_name,
        "orders": orders,
        "payments": [
            {
                "checkNumber": p.checkNumber,
                "paymentDate": p.paymentDate,
                "amount": p.amount,
            }
            for p in payments
        ],
    }


async def get_countries(db: AsyncSession):
    query = (
        select(Customer.country)
        .distinct()
        .order_by(Customer.country)
    )
    result = await db.execute(query)
    return [row[0] for row in result.all()]
