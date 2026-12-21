import jwt
import bcrypt
from datetime import datetime, timedelta
from django.conf import settings
from functools import wraps
from django.http import JsonResponse
from .models import User


def hash_password(password):
    """Hash a password using bcrypt"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt(10)).decode('utf-8')


def verify_password(password, hashed):
    """Verify a password against its hash"""
    if not hashed or not password:
        return False
    try:
        return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))
    except ValueError:
        return False


def generate_token(user_id, role):
    """Generate JWT token"""
    payload = {
        'purpose': 'auth',
        'user_id': str(user_id),
        'role': role,
        'exp': datetime.utcnow() + timedelta(days=7)
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm='HS256')


def decode_token(token):
    """Decode auth JWT token"""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=['HS256'])
        if payload.get('purpose', 'auth') != 'auth':
            return None
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None


def generate_onboarding_token(email, name, picture=None):
    """Generate a short-lived signed token for 2-step Google role onboarding."""
    payload = {
        'purpose': 'google_onboarding',
        'email': email,
        'name': name,
        'picture': picture,
        'exp': datetime.utcnow() + timedelta(minutes=10),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm='HS256')


def decode_onboarding_token(token):
    """Decode and validate Google onboarding JWT token."""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=['HS256'])
        if payload.get('purpose') != 'google_onboarding':
            return None
        return payload
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError):
        return None


def _extract_bearer_token(request):
    auth_header = request.headers.get('Authorization', '')
    parts = auth_header.split(' ', 1)
    if len(parts) != 2 or parts[0] != 'Bearer' or not parts[1].strip():
        return None
    return parts[1].strip()


def require_auth(view_func):
    """Decorator to require authentication"""
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        token = _extract_bearer_token(request)
        if not token:
            return JsonResponse({'error': 'No token provided'}, status=401)
        
        payload = decode_token(token)
        if not payload:
            return JsonResponse({'error': 'Invalid token'}, status=401)
        
        user = User.find_by_id(payload['user_id'])
        if not user:
            return JsonResponse({'error': 'User not found'}, status=401)
        if user.get('status') == 'inactive':
            return JsonResponse({'error': 'Account has been deactivated'}, status=403)
        
        request.user = user
        return view_func(request, *args, **kwargs)
    
    return wrapper


def require_role(*roles):
    """Decorator to require specific role(s). Already includes authentication check."""
    def decorator(view_func):
        @wraps(view_func)
        def wrapper(request, *args, **kwargs):
            token = _extract_bearer_token(request)
            if not token:
                return JsonResponse({'error': 'No token provided'}, status=401)
            
            payload = decode_token(token)
            if not payload:
                return JsonResponse({'error': 'Invalid token'}, status=401)
            
            user = User.find_by_id(payload['user_id'])
            if not user:
                return JsonResponse({'error': 'User not found'}, status=401)
            if user.get('status') == 'inactive':
                return JsonResponse({'error': 'Account has been deactivated'}, status=403)
            
            # Case-insensitive role check (DB / clients may vary in casing)
            allowed = {(r or '').strip().lower() for r in roles}
            user_role = (user.get('role') or '').strip().lower()
            if user_role not in allowed:
                return JsonResponse({'error': 'Unauthorized'}, status=403)
            
            request.user = user
            return view_func(request, *args, **kwargs)
        return wrapper
    return decorator
