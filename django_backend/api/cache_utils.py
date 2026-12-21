"""
Resilient Redis + In-Memory Cache & Sliding-Window Rate Limiter.

Uses Redis when REDIS_URL is configured and reachable, and falls back
automatically to a thread-safe in-memory store so local dev or transient
Redis blips never crash or block 100+ concurrent exam requests.
"""
from collections import deque
from functools import wraps
import json
import threading
import time

from django.conf import settings
from django.http import JsonResponse

try:
    import redis as redis_lib
except ImportError:  # pragma: no cover
    redis_lib = None

_REDIS_LOCK = threading.Lock()
_REDIS_CLIENT = None
_REDIS_RETRY_AFTER = 0.0
_REDIS_BACKOFF_SEC = 30.0

_MEM_LOCK = threading.Lock()
_MEM_CACHE = {}  # key -> (expires_at_mono, json_str)
_MEM_RATE = {}   # bucket -> deque[timestamp_mono]


def _get_redis():
    """Return a healthy Redis client if REDIS_URL is configured and reachable, else None."""
    global _REDIS_CLIENT, _REDIS_RETRY_AFTER
    url = (getattr(settings, 'REDIS_URL', '') or '').strip()
    if not url or redis_lib is None:
        return None

    now = time.monotonic()
    if _REDIS_CLIENT is not None:
        return _REDIS_CLIENT
    if now < _REDIS_RETRY_AFTER:
        return None

    with _REDIS_LOCK:
        if _REDIS_CLIENT is not None:
            return _REDIS_CLIENT
        if time.monotonic() < _REDIS_RETRY_AFTER:
            return None
        try:
            client = redis_lib.Redis.from_url(
                url,
                decode_responses=True,
                socket_connect_timeout=0.5,
                socket_timeout=0.5,
                health_check_interval=30,
            )
            client.ping()
            _REDIS_CLIENT = client
            return _REDIS_CLIENT
        except Exception:
            _REDIS_CLIENT = None
            _REDIS_RETRY_AFTER = time.monotonic() + _REDIS_BACKOFF_SEC
            return None


def _drop_redis():
    global _REDIS_CLIENT, _REDIS_RETRY_AFTER
    with _REDIS_LOCK:
        _REDIS_CLIENT = None
        _REDIS_RETRY_AFTER = time.monotonic() + _REDIS_BACKOFF_SEC


def cache_get_json(key):
    """Fetch JSON-decoded value from Redis or in-memory TTL cache."""
    r = _get_redis()
    if r is not None:
        try:
            raw = r.get(f'alice:cache:{key}')
            return json.loads(raw) if raw is not None else None
        except Exception:
            _drop_redis()

    now = time.monotonic()
    with _MEM_LOCK:
        entry = _MEM_CACHE.get(key)
        if not entry:
            return None
        exp, raw = entry
        if now >= exp:
            _MEM_CACHE.pop(key, None)
            return None
        return json.loads(raw)


def cache_set_json(key, value, ttl_seconds=30):
    """Store JSON-encoded value in Redis or in-memory TTL cache."""
    raw = json.dumps(value, default=str)
    r = _get_redis()
    if r is not None:
        try:
            r.setex(f'alice:cache:{key}', max(1, int(ttl_seconds)), raw)
            return
        except Exception:
            _drop_redis()

    exp = time.monotonic() + max(1, int(ttl_seconds))
    with _MEM_LOCK:
        if len(_MEM_CACHE) > 5000:
            # Evict expired entries first to keep memory bounded
            now = time.monotonic()
            expired = [k for k, (e, _) in _MEM_CACHE.items() if now >= e]
            for k in expired:
                _MEM_CACHE.pop(k, None)
            if len(_MEM_CACHE) > 5000:
                _MEM_CACHE.clear()
        _MEM_CACHE[key] = (exp, raw)


def cache_delete(key):
    """Delete a cache key from both Redis and local fallback."""
    r = _get_redis()
    if r is not None:
        try:
            r.delete(f'alice:cache:{key}')
        except Exception:
            _drop_redis()
    with _MEM_LOCK:
        _MEM_CACHE.pop(key, None)


def check_rate_limit(bucket, limit, window_seconds):
    """
    Fixed/sliding rate limit check.
    Returns (allowed: bool, remaining: int, retry_after_sec: int).
    """
    r = _get_redis()
    if r is not None:
        try:
            now_win = int(time.time() // window_seconds)
            redis_key = f'alice:rl:{bucket}:{now_win}'
            pipe = r.pipeline()
            pipe.incr(redis_key, 1)
            pipe.expire(redis_key, window_seconds + 2)
            count, _ = pipe.execute()
            remaining = max(0, limit - int(count))
            retry_after = max(1, window_seconds - (int(time.time()) % window_seconds))
            return int(count) <= limit, remaining, retry_after
        except Exception:
            _drop_redis()

    now = time.monotonic()
    cutoff = now - window_seconds
    with _MEM_LOCK:
        dq = _MEM_RATE.get(bucket)
        if dq is None:
            if len(_MEM_RATE) > 10000:
                _MEM_RATE.clear()
            dq = deque()
            _MEM_RATE[bucket] = dq
        while dq and dq[0] <= cutoff:
            dq.popleft()
        if len(dq) >= limit:
            retry_after = max(1, int(window_seconds - (now - dq[0])))
            return False, 0, retry_after
        dq.append(now)
        return True, max(0, limit - len(dq)), 0


def get_client_ip(request):
    """Extract client IP safely (respecting proxy X-Forwarded-For)."""
    xff = request.META.get('HTTP_X_FORWARDED_FOR')
    if xff:
        return xff.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR', 'unknown')


def rate_limit(scope, limit, window_seconds=60, key_type='ip'):
    """
    Decorator to rate-limit Django views.
    key_type:
      - 'ip'         : per client IP
      - 'user'       : per authenticated user id (falls back to IP)
      - 'user_or_ip' : user id if request.user present else IP
      - 'ip_email'   : per (IP, email) from JSON body (great for campus NAT logins)
    """
    def decorator(view_func):
        @wraps(view_func)
        def wrapper(request, *args, **kwargs):
            ip = get_client_ip(request)
            ident = ip

            if key_type in ('user', 'user_or_ip'):
                user = getattr(request, 'user', None)
                if isinstance(user, dict) and user.get('_id'):
                    ident = f"u:{user['_id']}"
                else:
                    ident = f"ip:{ip}"
            elif key_type == 'ip_email':
                email = ''
                try:
                    body = json.loads(request.body or '{}')
                    email = (body.get('email') or '').strip().lower()
                except Exception:
                    email = ''
                ident = f"ip:{ip}:em:{email or 'none'}"
            else:
                ident = f"ip:{ip}"

            allowed, remaining, retry_after = check_rate_limit(
                f'{scope}:{ident}', limit, window_seconds
            )
            if not allowed:
                resp = JsonResponse(
                    {
                        'error': 'Too many requests. Please wait a moment and try again.',
                        'retry_after': retry_after,
                    },
                    status=429,
                )
                resp['Retry-After'] = str(retry_after)
                return resp

            response = view_func(request, *args, **kwargs)
            try:
                response['X-RateLimit-Limit'] = str(limit)
                response['X-RateLimit-Remaining'] = str(remaining)
            except Exception:
                pass
            return response

        return wrapper

    return decorator
