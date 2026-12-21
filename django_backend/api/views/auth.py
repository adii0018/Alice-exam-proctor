import json
import requests
from pymongo.errors import DuplicateKeyError
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from ..models import User
from ..cache_utils import rate_limit
from ..authentication import (
    hash_password,
    verify_password,
    generate_token,
    generate_onboarding_token,
    decode_onboarding_token,
    require_auth,
)

# Persistent HTTP session reuses TCP/TLS connections to Google OAuth endpoints
_http_session = requests.Session()
ALLOWED_SIGNUP_ROLES = {'student', 'teacher'}


def _serialize_user(user):
    """Build complete public user payload including profile fields and avatar."""
    created_at = user.get('created_at')
    if hasattr(created_at, 'strftime'):
        created_at_str = created_at.strftime('%b %Y')
    elif isinstance(created_at, str):
        created_at_str = created_at
    else:
        created_at_str = None
    return {
        'id': str(user['_id']),
        'name': user['name'],
        'email': user['email'],
        'role': user['role'],
        'phone': user.get('phone'),
        'location': user.get('location'),
        'bio': user.get('bio'),
        'date_of_birth': user.get('date_of_birth'),
        'department': user.get('department'),
        'profile_picture': user.get('profile_picture'),
        'created_at': created_at_str,
    }


def _auth_success_response(user):
    token = generate_token(user['_id'], user['role'])
    return JsonResponse({
        'token': token,
        'user': _serialize_user(user),
    })


@csrf_exempt
@require_http_methods(["POST"])
@rate_limit('auth_register_ip', limit=120, window_seconds=60, key_type='ip')
@rate_limit('auth_register_email', limit=6, window_seconds=60, key_type='ip_email')
def register(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON payload'}, status=400)

    try:
        name = (data.get('name') or '').strip()
        email = (data.get('email') or '').strip().lower()
        password = data.get('password') or ''
        role = (data.get('role') or '').strip().lower()

        if not all([name, email, password]):
            return JsonResponse({'error': 'Name, email, and password are required'}, status=400)

        if len(password) < 6:
            return JsonResponse({'error': 'Password must be at least 6 characters'}, status=400)

        if role not in ALLOWED_SIGNUP_ROLES:
            return JsonResponse({'error': 'Please select a valid role: Student or Teacher'}, status=400)

        if User.find_by_email(email):
            return JsonResponse({'error': 'Email already exists'}, status=400)

        password_hash = hash_password(password)
        user = User.create(name, email, password_hash, role)
        return _auth_success_response(user)
    except DuplicateKeyError:
        return JsonResponse({'error': 'Email already exists'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
@rate_limit('auth_login_ip', limit=200, window_seconds=60, key_type='ip')
@rate_limit('auth_login_email', limit=10, window_seconds=60, key_type='ip_email')
def login(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON payload'}, status=400)

    try:
        email = (data.get('email') or '').strip().lower()
        password = data.get('password') or ''

        if not all([email, password]):
            return JsonResponse({'error': 'Missing credentials'}, status=400)

        user = User.find_by_email(email)
        if not user:
            return JsonResponse({'error': 'Invalid credentials'}, status=401)

        if user.get('status') == 'inactive':
            return JsonResponse({'error': 'Account has been deactivated'}, status=403)

        if not user.get('password'):
            return JsonResponse(
                {'error': 'This account uses Google Sign-In. Please continue with Google.'},
                status=401,
            )

        if not verify_password(password, user['password']):
            return JsonResponse({'error': 'Invalid credentials'}, status=401)

        return _auth_success_response(user)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
def get_current_user(request):
    return JsonResponse(_serialize_user(request.user))


@csrf_exempt
@require_http_methods(["POST"])
@rate_limit('auth_google', limit=150, window_seconds=60, key_type='ip')
def google_auth(request):
    """
    Step 1 of Google Sign-In / Sign-Up:
    - Existing user -> instant login (uses stored role in DB).
    - New user with pre-selected valid role -> creates account & logs in immediately.
    - New user without role -> returns needs_role_selection=True + short-lived onboarding_token
      WITHOUT creating the account yet.
    """
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON payload'}, status=400)

    try:
        access_token = data.get('credential')
        if not access_token:
            return JsonResponse({'error': 'Missing Google credential'}, status=400)

        google_resp = _http_session.get(
            'https://www.googleapis.com/oauth2/v3/userinfo',
            headers={'Authorization': f'Bearer {access_token}'},
            timeout=5,
        )
        if google_resp.status_code != 200:
            return JsonResponse({'error': 'Invalid Google token'}, status=401)

        info = google_resp.json()
        email = (info.get('email') or '').strip().lower()
        if not email or info.get('email_verified') is False:
            return JsonResponse({'error': 'Verified Google email is required'}, status=401)

        name = (info.get('name') or email.split('@')[0]).strip()
        picture = info.get('picture')

        # Existing user -> instant 1-step login using DB role
        user = User.find_by_email(email)
        if user:
            if user.get('status') == 'inactive':
                return JsonResponse({'error': 'Account has been deactivated'}, status=403)
            # Backfill profile picture on first Google login if empty
            if picture and not user.get('profile_picture'):
                User.update_profile(user['_id'], {'profile_picture': picture})
                user['profile_picture'] = picture
            return _auth_success_response(user)

        # New user -> check if a valid role was already explicitly chosen (e.g. on Register tab)
        requested_role = (data.get('role') or '').strip().lower()
        if requested_role:
            if requested_role not in ALLOWED_SIGNUP_ROLES:
                return JsonResponse({'error': 'Please select a valid role: Student or Teacher'}, status=400)
            user = User.create(
                name,
                email,
                password_hash='',
                role=requested_role,
                profile_picture=picture,
            )
            return _auth_success_response(user)

        # No role chosen yet -> ask user BEFORE creating account
        onboarding_token = generate_onboarding_token(email, name, picture)
        return JsonResponse({
            'needs_role_selection': True,
            'onboarding_token': onboarding_token,
            'email': email,
            'name': name,
            'picture': picture,
        })
    except DuplicateKeyError:
        user = User.find_by_email(email)
        if user:
            return _auth_success_response(user)
        return JsonResponse({'error': 'Account already exists'}, status=409)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
@rate_limit('auth_google_complete', limit=150, window_seconds=60, key_type='ip')
def google_auth_complete(request):
    """
    Step 2 of Google Sign-Up for new users:
    Verifies the short-lived onboarding_token locally (no extra Google API call)
    and creates the account with the user's explicitly chosen role.
    """
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON payload'}, status=400)

    try:
        onboarding_token = data.get('onboarding_token') or ''
        role = (data.get('role') or '').strip().lower()

        if role not in ALLOWED_SIGNUP_ROLES:
            return JsonResponse({'error': 'Please select a valid role: Student or Teacher'}, status=400)

        payload = decode_onboarding_token(onboarding_token)
        if not payload:
            return JsonResponse(
                {'error': 'Google session expired. Please click Continue with Google again.'},
                status=401,
            )

        email = (payload.get('email') or '').strip().lower()
        name = (payload.get('name') or email.split('@')[0]).strip()
        picture = payload.get('picture')

        # Guard against duplicate submission / race condition
        existing = User.find_by_email(email)
        if existing:
            if existing.get('status') == 'inactive':
                return JsonResponse({'error': 'Account has been deactivated'}, status=403)
            return _auth_success_response(existing)

        user = User.create(
            name,
            email,
            password_hash='',
            role=role,
            profile_picture=picture,
        )
        return _auth_success_response(user)
    except DuplicateKeyError:
        existing = User.find_by_email(email)
        if existing:
            return _auth_success_response(existing)
        return JsonResponse({'error': 'Account already exists'}, status=409)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["PUT", "PATCH"])
@require_auth
@rate_limit('profile_update', limit=20, window_seconds=60, key_type='user')
def update_profile(request):
    try:
        data = json.loads(request.body)
        user_id = request.user['_id']
        
        # Update user profile
        success = User.update_profile(user_id, data)
        
        if success:
            # Get updated user data
            updated_user = User.find_by_id(user_id)
            return JsonResponse({
                'message': 'Profile updated successfully',
                'user': _serialize_user(updated_user)
            })
        else:
            return JsonResponse({'error': 'No changes made'}, status=400)
            
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
