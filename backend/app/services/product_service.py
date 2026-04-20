from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from app.models.product import Product
from app.models.product_line import ProductLine
from typing import Optional
import math


async def get_products(
    db: AsyncSession,
    page: int = 1,
    page_size: int = 20,
    search: Optional[str] = None,
    product_line: Optional[str] = None,
    vendor: Optional[str] = None,
    sort_by: str = "productName",
    sort_order: str = "asc",
):
    query = select(Product)
    count_query = select(func.count(Product.productCode))

    if search:
        search_filter = or_(
            Product.productName.ilike(f"%{search}%"),
            Product.productCode.ilike(f"%{search}%"),
            Product.productVendor.ilike(f"%{search}%"),
        )
        query = query.where(search_filter)
        count_query = count_query.where(search_filter)

    if product_line:
        query = query.where(Product.productLine == product_line)
        count_query = count_query.where(Product.productLine == product_line)

    if vendor:
        query = query.where(Product.productVendor.ilike(f"%{vendor}%"))
        count_query = count_query.where(Product.productVendor.ilike(f"%{vendor}%"))

    # Sort
    sort_col = getattr(Product, sort_by, Product.productName)
    if sort_order == "desc":
        query = query.order_by(sort_col.desc())
    else:
        query = query.order_by(sort_col.asc())

    # Count
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    products = result.scalars().all()

    return {
        "items": products,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": math.ceil(total / page_size) if page_size > 0 else 0,
    }


async def get_product_lines(db: AsyncSession):
    query = select(ProductLine.productLine).order_by(ProductLine.productLine)
    result = await db.execute(query)
    return [row[0] for row in result.all()]
