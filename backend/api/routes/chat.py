from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sse_starlette.sse import EventSourceResponse
import json
from services.agent_service import agent_service

router = APIRouter()

class ChatRequest(BaseModel):
    message: str

@router.post("/")
async def chat_endpoint(request: ChatRequest):
    """
    Streaming endpoint for AI Chat.
    """
    async def event_generator():
        async for event in agent_service.run_chat_stream(request.message):
            yield json.dumps(event)

    # Add headers to prevent caching
    headers = {
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
    }

    return EventSourceResponse(event_generator(), headers=headers)
