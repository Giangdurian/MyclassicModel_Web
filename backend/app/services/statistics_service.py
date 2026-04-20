from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, extract, case, text
from app.models.customer import Customer
from app.models.order import Order
from app.models.order_detail import OrderDetail
from app.models.product import Product
from app.models.payment import Payment
from typing import Optional
from datetime import date


async def get_dashboard_stats(db: AsyncSession):
    # Total revenue
    revenue_q = select(
        func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach)
    )
    revenue_result = await db.execute(revenue_q)
    total_revenue = revenue_result.scalar() or 0

    # Total orders
    orders_q = select(func.count(func.distinct(Order.orderNumber)))
    orders_result = await db.execute(orders_q)
    total_orders = orders_result.scalar() or 0

    # Total customers
    customers_q = select(func.count(Customer.customerNumber))
    customers_result = await db.execute(customers_q)
    total_customers = customers_result.scalar() or 0

    # Total products
    products_q = select(func.count(Product.productCode))
    products_result = await db.execute(products_q)
    total_products = products_result.scalar() or 0

    return {
        "totalRevenue": total_revenue,
        "totalOrders": total_orders,
        "totalCustomers": total_customers,
        "totalProducts": total_products,
    }


async def get_revenue_by_time(
    db: AsyncSession,
    group_by: str = "month",
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
):
    if group_by == "year":
        period_expr = func.concat(extract("year", Order.orderDate))
    elif group_by == "quarter":
        period_expr = func.concat(
            extract("year", Order.orderDate),
            "-Q",
            func.quarter(Order.orderDate),
        )
    else:  # month
        period_expr = func.date_format(Order.orderDate, "%Y-%m")

    query = (
        select(
            period_expr.label("period"),
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label(
                "revenue"
            ),
            func.count(func.distinct(Order.orderNumber)).label("orderCount"),
        )
        .select_from(Order.__table__.join(OrderDetail.__table__))
        .group_by(text("period"))
        .order_by(text("period"))
    )

    if date_from:
        query = query.where(Order.orderDate >= date_from)
    if date_to:
        query = query.where(Order.orderDate <= date_to)

    result = await db.execute(query)
    return [
        {
            "period": str(row.period),
            "revenue": row.revenue,
            "orderCount": row.orderCount,
        }
        for row in result.all()
    ]


async def get_revenue_by_customer(
    db: AsyncSession,
    top_n: int = 10,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
):
    query = (
        select(
            Customer.customerNumber,
            Customer.customerName,
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label(
                "revenue"
            ),
            func.count(func.distinct(Order.orderNumber)).label("orderCount"),
        )
        .select_from(
            Customer.__table__
            .join(Order.__table__)
            .join(OrderDetail.__table__)
        )
        .group_by(Customer.customerNumber, Customer.customerName)
        .order_by(text("revenue DESC"))
        .limit(top_n)
    )

    if date_from:
        query = query.where(Order.orderDate >= date_from)
    if date_to:
        query = query.where(Order.orderDate <= date_to)

    result = await db.execute(query)
    return [
        {
            "customerNumber": row.customerNumber,
            "customerName": row.customerName,
            "revenue": row.revenue,
            "orderCount": row.orderCount,
        }
        for row in result.all()
    ]


async def get_revenue_by_product(
    db: AsyncSession,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
):
    query = (
        select(
            Product.productLine,
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label(
                "revenue"
            ),
            func.sum(OrderDetail.quantityOrdered).label("quantitySold"),
        )
        .select_from(
            OrderDetail.__table__
            .join(Product.__table__)
            .join(Order.__table__)
        )
        .group_by(Product.productLine)
        .order_by(text("revenue DESC"))
    )

    if date_from:
        query = query.where(Order.orderDate >= date_from)
    if date_to:
        query = query.where(Order.orderDate <= date_to)

    result = await db.execute(query)
    return [
        {
            "productLine": row.productLine,
            "revenue": row.revenue,
            "quantitySold": row.quantitySold,
        }
        for row in result.all()
    ]


async def get_revenue_by_country(
    db: AsyncSession,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
):
    query = (
        select(
            Customer.country,
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label(
                "revenue"
            ),
            func.count(func.distinct(Customer.customerNumber)).label("customerCount"),
        )
        .select_from(
            Customer.__table__
            .join(Order.__table__)
            .join(OrderDetail.__table__)
        )
        .group_by(Customer.country)
        .order_by(text("revenue DESC"))
    )

    if date_from:
        query = query.where(Order.orderDate >= date_from)
    if date_to:
        query = query.where(Order.orderDate <= date_to)

    result = await db.execute(query)
    return [
        {
            "country": row.country,
            "revenue": row.revenue,
            "customerCount": row.customerCount,
        }
        for row in result.all()
    ]


async def get_orders_by_status(db: AsyncSession):
    query = (
        select(
            Order.status,
            func.count(Order.orderNumber).label("count"),
        )
        .group_by(Order.status)
        .order_by(text("count DESC"))
    )
    result = await db.execute(query)
    return [
        {"status": row.status, "count": row.count}
        for row in result.all()
    ]


async def get_pivot_data(
    db: AsyncSession,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
):
    query = (
        select(
            Customer.customerName,
            Customer.country,
            Customer.city,
            Order.orderDate,
            extract("year", Order.orderDate).label("orderYear"),
            extract("month", Order.orderDate).label("orderMonth"),
            func.concat("Q", func.quarter(Order.orderDate)).label("orderQuarter"),
            Order.status,
            Product.productName,
            Product.productLine,
            OrderDetail.quantityOrdered,
            OrderDetail.priceEach,
            (OrderDetail.quantityOrdered * OrderDetail.priceEach).label("totalPrice"),
        )
        .select_from(
            Customer.__table__
            .join(Order.__table__)
            .join(OrderDetail.__table__)
            .join(Product.__table__)
        )
        .order_by(Order.orderDate)
    )

    if date_from:
        query = query.where(Order.orderDate >= date_from)
    if date_to:
        query = query.where(Order.orderDate <= date_to)

    result = await db.execute(query)
    return [
        {
            "customerName": row.customerName,
            "country": row.country,
            "city": row.city,
            "orderDate": str(row.orderDate),
            "orderYear": int(row.orderYear),
            "orderMonth": int(row.orderMonth),
            "orderQuarter": row.orderQuarter,
            "status": row.status,
            "productName": row.productName,
            "productLine": row.productLine,
            "quantityOrdered": row.quantityOrdered,
            "priceEach": float(row.priceEach),
            "totalPrice": float(row.totalPrice),
        }
        for row in result.all()
    ]
