from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.services import product_service
from typing import Optional

router = APIRouter()


@router.get("/")
async def list_products(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    product_line: Optional[str] = None,
    vendor: Optional[str] = None,
    sort_by: str = "productName",
    sort_order: str = "asc",
    db: AsyncSession = Depends(get_db),
):
    return await product_service.get_products(
        db, page, page_size, search, product_line, vendor, sort_by, sort_order
    )


@router.get("/lines")
async def list_product_lines(db: AsyncSession = Depends(get_db)):
    return await product_service.get_product_lines(db)
