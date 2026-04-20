from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.services import order_service
from typing import Optional
from datetime import date

router = APIRouter()


@router.get("/")
async def list_orders(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    status: Optional[str] = None,
    customer_id: Optional[int] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    sort_by: str = "orderDate",
    sort_order: str = "desc",
    db: AsyncSession = Depends(get_db),
):
    return await order_service.get_orders(
        db, page, page_size, search, status, customer_id,
        date_from, date_to, sort_by, sort_order
    )


@router.get("/statuses")
async def list_statuses(db: AsyncSession = Depends(get_db)):
    return await order_service.get_order_statuses(db)


@router.get("/{order_number}")
async def get_order(
    order_number: int,
    db: AsyncSession = Depends(get_db),
):
    result = await order_service.get_order_detail(db, order_number)
    if not result:
        raise HTTPException(status_code=404, detail="Order not found")
    return result
