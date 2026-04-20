from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from app.models.order import Order
from app.models.order_detail import OrderDetail
from app.models.customer import Customer
from app.models.product import Product
from typing import Optional
from datetime import date
import math


async def get_orders(
    db: AsyncSession,
    page: int = 1,
    page_size: int = 20,
    search: Optional[str] = None,
    status: Optional[str] = None,
    customer_id: Optional[int] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    sort_by: str = "orderDate",
    sort_order: str = "desc",
):
    # Base query with customer name and order total
    query = (
        select(
            Order.orderNumber,
            Order.orderDate,
            Order.requiredDate,
            Order.shippedDate,
            Order.status,
            Order.comments,
            Order.customerNumber,
            Customer.customerName,
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label(
                "orderTotal"
            ),
        )
        .join(Customer, Order.customerNumber == Customer.customerNumber)
        .join(OrderDetail, Order.orderNumber == OrderDetail.orderNumber)
        .group_by(
            Order.orderNumber,
            Order.orderDate,
            Order.requiredDate,
            Order.shippedDate,
            Order.status,
            Order.comments,
            Order.customerNumber,
            Customer.customerName,
        )
    )

    count_query = select(func.count(func.distinct(Order.orderNumber)))

    # Filters
    if search:
        search_filter = or_(
            Customer.customerName.ilike(f"%{search}%"),
            Order.comments.ilike(f"%{search}%"),
        )
        query = query.where(search_filter)
        count_query = count_query.select_from(
            Order.__table__.join(Customer.__table__)
        ).where(search_filter)

    if status:
        query = query.where(Order.status == status)
        if not search:
            count_query = count_query.where(Order.status == status)
        else:
            count_query = count_query.where(Order.status == status)

    if customer_id:
        query = query.where(Order.customerNumber == customer_id)
        count_query = count_query.where(Order.customerNumber == customer_id)

    if date_from:
        query = query.where(Order.orderDate >= date_from)
        count_query = count_query.where(Order.orderDate >= date_from)

    if date_to:
        query = query.where(Order.orderDate <= date_to)
        count_query = count_query.where(Order.orderDate <= date_to)

    # Sort
    if sort_by == "orderTotal":
        sort_expr = func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach)
    else:
        sort_expr = getattr(Order, sort_by, Order.orderDate)

    if sort_order == "desc":
        query = query.order_by(sort_expr.desc())
    else:
        query = query.order_by(sort_expr.asc())

    # Count
    if not search:
        count_query = count_query.select_from(Order)
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    rows = result.all()

    items = [
        {
            "orderNumber": row.orderNumber,
            "orderDate": row.orderDate,
            "requiredDate": row.requiredDate,
            "shippedDate": row.shippedDate,
            "status": row.status,
            "comments": row.comments,
            "customerNumber": row.customerNumber,
            "customerName": row.customerName,
            "orderTotal": row.orderTotal,
            "details": [],
        }
        for row in rows
    ]

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": math.ceil(total / page_size) if page_size > 0 else 0,
    }


async def get_order_detail(db: AsyncSession, order_number: int):
    # Get order
    order_query = (
        select(Order, Customer.customerName)
        .join(Customer, Order.customerNumber == Customer.customerNumber)
        .where(Order.orderNumber == order_number)
    )
    order_result = await db.execute(order_query)
    row = order_result.first()

    if not row:
        return None

    order, customer_name = row

    # Get order details with product names
    details_query = (
        select(
            OrderDetail.productCode,
            Product.productName,
            OrderDetail.quantityOrdered,
            OrderDetail.priceEach,
            OrderDetail.orderLineNumber,
            (OrderDetail.quantityOrdered * OrderDetail.priceEach).label("lineTotal"),
        )
        .join(Product, OrderDetail.productCode == Product.productCode)
        .where(OrderDetail.orderNumber == order_number)
        .order_by(OrderDetail.orderLineNumber)
    )
    details_result = await db.execute(details_query)
    details = [
        {
            "productCode": d.productCode,
            "productName": d.productName,
            "quantityOrdered": d.quantityOrdered,
            "priceEach": d.priceEach,
            "orderLineNumber": d.orderLineNumber,
            "lineTotal": d.lineTotal,
        }
        for d in details_result.all()
    ]

    order_total = sum(d["lineTotal"] for d in details)

    return {
        "orderNumber": order.orderNumber,
        "orderDate": order.orderDate,
        "requiredDate": order.requiredDate,
        "shippedDate": order.shippedDate,
        "status": order.status,
        "comments": order.comments,
        "customerNumber": order.customerNumber,
        "customerName": customer_name,
        "orderTotal": order_total,
        "details": details,
    }


async def get_order_statuses(db: AsyncSession):
    query = select(Order.status).distinct().order_by(Order.status)
    result = await db.execute(query)
    return [row[0] for row in result.all()]
