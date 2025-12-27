import os
import logging
from dotenv import load_dotenv
from google import genai
from google.genai import types
from faq import SYSTEM_PROMPT

load_dotenv()

logger = logging.getLogger(__name__)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    logger.warning("GEMINI_API_KEY not set. LLM service will not work.")

client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None

MODEL_NAME = "gemini-2.0-flash-exp"
MAX_OUTPUT_TOKENS = 250
TEMPERATURE = 0.7


class LLMError(Exception):
    pass


def format_history_for_llm(history: list[dict]) -> list[types.Content]:
    contents = []
    for msg in history:
        role = "user" if msg["sender"] == "user" else "model"
        contents.append(
            types.Content(
                role=role,
                parts=[types.Part.from_text(text=msg["text"])]
            )
        )
    return contents


async def generate_reply(history: list[dict], user_message: str) -> str:
    if not client:
        raise LLMError("LLM service not configured. Please set GEMINI_API_KEY.")
    
    try:
        contents = format_history_for_llm(history)
        
        contents.append(
            types.Content(
                role="user",
                parts=[types.Part.from_text(text=user_message)]
            )
        )
        
        config = types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            temperature=TEMPERATURE,
            max_output_tokens=MAX_OUTPUT_TOKENS,
        )
        
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=contents,
            config=config
        )
        
        if response.text:
            return response.text.strip()
        else:
            logger.warning("Empty response from Gemini API")
            return "I apologize, but I couldn't generate a response. Please try again."
            
    except Exception as e:
        logger.error(f"Gemini API error: {type(e).__name__}: {str(e)}")
        
        error_msg = str(e).lower()
        
        if "api key" in error_msg or "authentication" in error_msg:
            raise LLMError("There's a configuration issue. Please contact support.")
        elif "rate limit" in error_msg or "quota" in error_msg:
            raise LLMError("We're experiencing high demand. Please try again in a moment.")
        elif "timeout" in error_msg:
            raise LLMError("The request timed out. Please try again.")
        else:
            raise LLMError("I'm having trouble connecting. Please try again shortly.")
