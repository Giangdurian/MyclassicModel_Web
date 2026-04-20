from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.services import statistics_service
from typing import Optional
from datetime import date

router = APIRouter()


@router.get("/dashboard")
async def dashboard(db: AsyncSession = Depends(get_db)):
    return await statistics_service.get_dashboard_stats(db)


@router.get("/revenue-by-time")
async def revenue_by_time(
    group_by: str = Query("month", regex="^(month|quarter|year)$"),
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    db: AsyncSession = Depends(get_db),
):
    return await statistics_service.get_revenue_by_time(db, group_by, date_from, date_to)


@router.get("/revenue-by-customer")
async def revenue_by_customer(
    top_n: int = Query(10, ge=1, le=50),
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    db: AsyncSession = Depends(get_db),
):
    return await statistics_service.get_revenue_by_customer(db, top_n, date_from, date_to)


@router.get("/revenue-by-product")
async def revenue_by_product(
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    db: AsyncSession = Depends(get_db),
):
    return await statistics_service.get_revenue_by_product(db, date_from, date_to)


@router.get("/revenue-by-country")
async def revenue_by_country(
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    db: AsyncSession = Depends(get_db),
):
    return await statistics_service.get_revenue_by_country(db, date_from, date_to)


@router.get("/orders-by-status")
async def orders_by_status(db: AsyncSession = Depends(get_db)):
    return await statistics_service.get_orders_by_status(db)


@router.get("/pivot-data")
async def pivot_data(
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    db: AsyncSession = Depends(get_db),
):
    return await statistics_service.get_pivot_data(db, date_from, date_to)
