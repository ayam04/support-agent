import uuid
import logging
from datetime import datetime
from fastapi import APIRouter, HTTPException, status

from models import ChatRequest, ChatResponse, ConversationHistory, Message, ErrorResponse
from database import create_conversation, save_message, get_conversation_messages, conversation_exists
from cache import get_cached_conversation, append_to_cache, cache_conversation
from llm_service import generate_reply, LLMError

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/chat", tags=["chat"])


def get_history_with_cache(session_id: str) -> list[dict]:
    cached = get_cached_conversation(session_id)
    if cached is not None:
        return cached
    
    messages = get_conversation_messages(session_id)
    if messages:
        cache_conversation(session_id, messages)
    return messages


@router.post(
    "/message",
    response_model=ChatResponse,
    responses={
        400: {"model": ErrorResponse},
        500: {"model": ErrorResponse},
    }
)
async def send_message(request: ChatRequest) -> ChatResponse:
    try:
        session_id = request.session_id or str(uuid.uuid4())
        
        if not conversation_exists(session_id):
            create_conversation(session_id)
            logger.info(f"Created new conversation: {session_id}")
        
        history = get_history_with_cache(session_id)
        
        user_message_id = str(uuid.uuid4())
        timestamp = datetime.now().isoformat()
        
        save_message(
            message_id=user_message_id,
            conversation_id=session_id,
            sender="user",
            text=request.message
        )
        
        user_msg = {
            "id": user_message_id,
            "sender": "user",
            "text": request.message,
            "timestamp": timestamp
        }
        append_to_cache(session_id, user_msg)
        
        try:
            reply = await generate_reply(history, request.message)
        except LLMError as e:
            error_message = str(e)
            ai_message_id = str(uuid.uuid4())
            ai_timestamp = datetime.now().isoformat()
            save_message(
                message_id=ai_message_id,
                conversation_id=session_id,
                sender="ai",
                text=error_message
            )
            ai_msg = {
                "id": ai_message_id,
                "sender": "ai",
                "text": error_message,
                "timestamp": ai_timestamp
            }
            append_to_cache(session_id, ai_msg)
            return ChatResponse(reply=error_message, session_id=session_id)
        
        ai_message_id = str(uuid.uuid4())
        ai_timestamp = datetime.now().isoformat()
        save_message(
            message_id=ai_message_id,
            conversation_id=session_id,
            sender="ai",
            text=reply
        )
        
        ai_msg = {
            "id": ai_message_id,
            "sender": "ai",
            "text": reply,
            "timestamp": ai_timestamp
        }
        append_to_cache(session_id, ai_msg)
        
        logger.info(f"Message processed for session: {session_id}")
        return ChatResponse(reply=reply, session_id=session_id)
        
    except Exception as e:
        logger.error(f"Error processing message: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while processing your message. Please try again."
        )


@router.get(
    "/history/{session_id}",
    response_model=ConversationHistory,
    responses={
        404: {"model": ErrorResponse},
    }
)
async def get_history(session_id: str) -> ConversationHistory:
    if not conversation_exists(session_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )
    
    messages = get_history_with_cache(session_id)
    
    return ConversationHistory(
        session_id=session_id,
        messages=[
            Message(
                id=msg["id"],
                sender=msg["sender"],
                text=msg["text"],
                timestamp=msg.get("timestamp", datetime.now().isoformat())
            )
            for msg in messages
        ]
    )


@router.get("/health")
async def health_check():
    return {"status": "healthy"}
