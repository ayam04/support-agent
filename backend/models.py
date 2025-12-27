from pydantic import BaseModel, Field, field_validator
from typing import Optional
from datetime import datetime


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=5000)
    session_id: Optional[str] = Field(None, pattern=r'^[a-zA-Z0-9-]+$')
    
    @field_validator('message')
    @classmethod
    def message_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError('Message cannot be empty or whitespace only')
        return v.strip()


class ChatResponse(BaseModel):
    reply: str
    session_id: str


class Message(BaseModel):
    id: str
    sender: str
    text: str
    timestamp: datetime


class ConversationHistory(BaseModel):
    session_id: str
    messages: list[Message]


class ErrorResponse(BaseModel):
    error: str
    detail: Optional[str] = None
