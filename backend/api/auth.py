import json
import time
import requests
import jwt
from django.conf import settings
from django.http import JsonResponse
from functools import wraps
from jwt import PyJWKClient

_jwk_client = None
_last_fetch = 0


def _get_jwk_client():
    global _jwk_client, _last_fetch
    if not settings.CLERK_JWKS_URL:
        return None
    now = int(time.time())
    if _jwk_client is None or now - _last_fetch > 3600:
        _jwk_client = PyJWKClient(settings.CLERK_JWKS_URL)
        _last_fetch = now
    return _jwk_client


def require_auth(view):
    @wraps(view)
    def wrapper(request, *args, **kwargs):
        auth = request.META.get('HTTP_AUTHORIZATION', '')
        if not auth.startswith('Bearer '):
            return JsonResponse({'detail': 'Unauthorized'}, status=401)
        token = auth.split(' ', 1)[1]
        try:
            client = _get_jwk_client()
            if client:
                signing_key = client.get_signing_key_from_jwt(token)
                data = jwt.decode(token, signing_key.key, algorithms=["RS256"], options={"verify_aud": False})
            else:
                data = jwt.decode(token, options={"verify_signature": False})
        except Exception as e:
            return JsonResponse({'detail': 'Invalid token', 'error': str(e)}, status=401)
        request.user_claims = data
        return view(request, *args, **kwargs)
    return wrapper


def get_user_context(request):
    claims = getattr(request, 'user_claims', {})
    user_id = claims.get('sub') or claims.get('user_id')
    email = (
        claims.get('email')
        or claims.get('email_address')
        or claims.get('primary_email')
        or claims.get('primary_email_address')
    )
    role = claims.get('role', 'user')
    # Promote to admin if email is in ADMIN_EMAILS
    if email and email in getattr(settings, 'ADMIN_EMAILS', []):
        role = 'admin'
    return user_id, email, role
