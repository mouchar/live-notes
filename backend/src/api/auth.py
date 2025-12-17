"""Authentication endpoints."""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr, Field

from src.api.deps import CurrentUser, SessionDep, SettingsDep
from src.config import Settings
from src.models import AuthProvider, User, UserPublic
from src.services.auth import (
    create_access_token,
    hash_password,
    validate_email,
    validate_password_strength,
    verify_password,
)
from src.services.users import UserService

logger = logging.getLogger(__name__)

router = APIRouter()


class RegisterRequest(BaseModel):
    """Request body for user registration."""

    email: str = Field(max_length=255)
    display_name: str = Field(min_length=1, max_length=255)
    password: str = Field(min_length=8)


def set_auth_cookie(response: Response, token: str, settings: Settings) -> None:
    """Set authentication cookie with JWT token."""
    response.set_cookie(
        key="token",
        value=token,
        httponly=True,
        secure=False,  # Set to True in production with HTTPS
        samesite="lax",
        max_age=settings.jwt_expire_days * 24 * 60 * 60,
    )


def clear_auth_cookie(response: Response) -> None:
    """Clear authentication cookie."""
    response.delete_cookie(key="token")


@router.post("/register", status_code=status.HTTP_201_CREATED, response_model=UserPublic)
async def register(
    request: RegisterRequest,
    response: Response,
    session: SessionDep,
    settings: SettingsDep,
) -> User:
    """Register a new user with email and password.

    Args:
        request: Registration data
        response: FastAPI response for setting cookies
        session: Database session
        settings: Application settings

    Returns:
        Created user data

    Raises:
        HTTPException: If validation fails or email is taken
    """
    # Validate email format (FR-018)
    if not validate_email(request.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid email format",
        )

    # Validate password strength (FR-019)
    if not validate_password_strength(request.password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 8 characters",
        )

    user_service = UserService(session)
    user, error = user_service.create_email_user(
        email=request.email,
        display_name=request.display_name,
        password=request.password,
    )

    if error:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=error)

    # Set auth cookie
    token = create_access_token(user.id)
    set_auth_cookie(response, token, settings)

    logger.info(f"User registered: {user.email}")
    return user


@router.post("/login", response_model=UserPublic)
async def login(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    response: Response,
    session: SessionDep,
    settings: SettingsDep,
) -> User:
    """Login with email and password.

    Args:
        form_data: OAuth2 form with username (email) and password
        response: FastAPI response for setting cookies
        session: Database session
        settings: Application settings

    Returns:
        User data

    Raises:
        HTTPException: If credentials are invalid
    """
    user_service = UserService(session)
    user = user_service.get_by_email(form_data.username)

    if not user or not user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )

    if not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )

    # Set auth cookie
    token = create_access_token(user.id)
    set_auth_cookie(response, token, settings)

    logger.info(f"User logged in: {user.email}")
    return user


@router.post("/logout")
async def logout(response: Response) -> dict:
    """Logout and clear session cookie.

    Args:
        response: FastAPI response for clearing cookies

    Returns:
        Success message
    """
    clear_auth_cookie(response)
    return {"message": "Logged out successfully"}


@router.get("/me", response_model=UserPublic)
async def get_current_user(current_user: CurrentUser) -> User:
    """Get current authenticated user.

    Args:
        current_user: Authenticated user from dependency

    Returns:
        Current user data
    """
    return current_user


# OAuth endpoints will be added in T038, T039
@router.get("/github/login")
async def github_login(settings: SettingsDep) -> dict:
    """Initiate GitHub OAuth login.

    This is a placeholder - full implementation in T038.
    """
    if not settings.github_enabled:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GitHub authentication is not configured",
        )
    # TODO: Implement GitHub OAuth redirect
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="GitHub OAuth not yet implemented",
    )


@router.get("/github/callback")
async def github_callback() -> dict:
    """GitHub OAuth callback.

    This is a placeholder - full implementation in T038.
    """
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="GitHub OAuth not yet implemented",
    )


@router.get("/google/login")
async def google_login(settings: SettingsDep) -> dict:
    """Initiate Google OAuth login.

    This is a placeholder - full implementation in T039.
    """
    if not settings.google_enabled:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google authentication is not configured",
        )
    # TODO: Implement Google OAuth redirect
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Google OAuth not yet implemented",
    )


@router.get("/google/callback")
async def google_callback() -> dict:
    """Google OAuth callback.

    This is a placeholder - full implementation in T039.
    """
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Google OAuth not yet implemented",
    )
