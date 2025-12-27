import os
import json
import logging
from typing import Optional
import redis
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
CACHE_TTL = 3600

_redis_client: Optional[redis.Redis] = None


def get_redis_client() -> Optional[redis.Redis]:
    global _redis_client
    if _redis_client is None:
        try:
            _redis_client = redis.from_url(REDIS_URL, decode_responses=True)
            _redis_client.ping()
            logger.info("Redis connection established")
        except Exception as e:
            logger.warning(f"Redis connection failed: {e}. Caching disabled.")
            _redis_client = None
    return _redis_client


def cache_conversation(session_id: str, messages: list[dict]) -> bool:
    client = get_redis_client()
    if not client:
        return False
    try:
        key = f"chat:history:{session_id}"
        client.setex(key, CACHE_TTL, json.dumps(messages))
        return True
    except Exception as e:
        logger.error(f"Cache write error: {e}")
        return False


def get_cached_conversation(session_id: str) -> Optional[list[dict]]:
    client = get_redis_client()
    if not client:
        return None
    try:
        key = f"chat:history:{session_id}"
        data = client.get(key)
        if data:
            return json.loads(data)
        return None
    except Exception as e:
        logger.error(f"Cache read error: {e}")
        return None


def append_to_cache(session_id: str, message: dict) -> bool:
    client = get_redis_client()
    if not client:
        return False
    try:
        key = f"chat:history:{session_id}"
        existing = client.get(key)
        messages = json.loads(existing) if existing else []
        messages.append(message)
        client.setex(key, CACHE_TTL, json.dumps(messages))
        return True
    except Exception as e:
        logger.error(f"Cache append error: {e}")
        return False


def invalidate_cache(session_id: str) -> bool:
    client = get_redis_client()
    if not client:
        return False
    try:
        key = f"chat:history:{session_id}"
        client.delete(key)
        return True
    except Exception as e:
        logger.error(f"Cache invalidate error: {e}")
        return False
