from fastapi import Request, HTTPException, status
from clerk_backend_api import Clerk
from clerk_backend_api.security import authenticate_request
from clerk_backend_api.security.types import AuthenticateRequestOptions
from .config import CLERK_SECRET_KEY

def get_clerk_client() -> Clerk:
    return Clerk(bearer_auth=CLERK_SECRET_KEY)

async def get_current_user(request: Request):
    if not CLERK_SECRET_KEY:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                            detail="Clerk secret key not configured on server")
    sdk = get_clerk_client()
    request_state = sdk.authenticate_request(request, AuthenticateRequestOptions())
    if not request_state.is_signed_in:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    return request_state.payload
