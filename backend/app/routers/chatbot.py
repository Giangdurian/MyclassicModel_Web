from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from app.database import get_db
from app.services import chatbot_service

router = APIRouter()


class ChatRequest(BaseModel):
    question: str


@router.post("/ask")
async def ask_chatbot(
    request: ChatRequest,
    db: AsyncSession = Depends(get_db),
):
    return await chatbot_service.ask_question(db, request.question)
