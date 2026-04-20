from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.services import customer_service
from typing import Optional

router = APIRouter()


@router.get("/")
async def list_customers(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    country: Optional[str] = None,
    city: Optional[str] = None,
    sort_by: str = "customerNumber",
    sort_order: str = "asc",
    db: AsyncSession = Depends(get_db),
):
    return await customer_service.get_customers(
        db, page, page_size, search, country, city, sort_by, sort_order
    )


@router.get("/countries")
async def list_countries(db: AsyncSession = Depends(get_db)):
    return await customer_service.get_countries(db)


@router.get("/{customer_number}")
async def get_customer(
    customer_number: int,
    db: AsyncSession = Depends(get_db),
):
    result = await customer_service.get_customer_detail(db, customer_number)
    if not result:
        raise HTTPException(status_code=404, detail="Customer not found")
    return result
