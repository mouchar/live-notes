"""Authentication endpoints."""

import logging
import os
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.responses import RedirectResponse
from fastapi.security import OAuth2PasswordRequestForm
from fastapi_sso.sso.github import GithubSSO
from fastapi_sso.sso.google import GoogleSSO
from pydantic import BaseModel, Field

from src.api.deps import CurrentUser, SessionDep, SettingsDep
from src.config import Settings, get_settings
from src.models import AuthProvider, User, UserPublic
from src.services.auth import (
    create_access_token,
    validate_email,
    validate_password_strength,
    verify_password,
)
from src.services.users import UserService

# Allow insecure HTTP for local development
os.environ["OAUTHLIB_INSECURE_TRANSPORT"] = "1"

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

    if error or user is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=error or "Registration failed")

    # User ID is guaranteed to be set after creation
    assert user.id is not None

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

    # User ID is guaranteed to be set for existing users
    assert user.id is not None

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


# OAuth SSO factory functions
def get_github_sso(settings: Settings = Depends(get_settings)) -> GithubSSO | None:
    """Create GitHub SSO instance if configured."""
    if not settings.github_enabled:
        return None
    # Type assertions - github_enabled ensures these are not None
    assert settings.github_client_id is not None
    assert settings.github_client_secret is not None
    return GithubSSO(
        client_id=settings.github_client_id,
        client_secret=settings.github_client_secret,
        redirect_uri=f"{settings.backend_url}/auth/github/callback",
        allow_insecure_http=True,  # Allow HTTP for local development
    )


def get_google_sso(settings: Settings = Depends(get_settings)) -> GoogleSSO | None:
    """Create Google SSO instance if configured."""
    if not settings.google_enabled:
        return None
    # Type assertions - google_enabled ensures these are not None
    assert settings.google_client_id is not None
    assert settings.google_client_secret is not None
    return GoogleSSO(
        client_id=settings.google_client_id,
        client_secret=settings.google_client_secret,
        redirect_uri=f"{settings.backend_url}/auth/google/callback",
        allow_insecure_http=True,  # Allow HTTP for local development
    )


# T038: GitHub OAuth endpoints
@router.get("/github/login")
async def github_login(
    github_sso: Annotated[GithubSSO | None, Depends(get_github_sso)],
):
    """Initiate GitHub OAuth login.

    Redirects to GitHub consent screen for authentication.

    Args:
        settings: Application settings
        github_sso: GitHub SSO instance

    Returns:
        Redirect to GitHub OAuth consent screen

    Raises:
        HTTPException: If GitHub OAuth is not configured
    """
    if not github_sso:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GitHub authentication is not configured",
        )
    async with github_sso:
        return await github_sso.get_login_redirect()


@router.get("/github/callback")
async def github_callback(
    request: Request,
    session: SessionDep,
    settings: SettingsDep,
    github_sso: Annotated[GithubSSO | None, Depends(get_github_sso)],
):
    """GitHub OAuth callback.

    Processes the OAuth callback, creates or retrieves user, and redirects to frontend.

    Args:
        request: FastAPI request with OAuth code
        response: FastAPI response for setting cookies
        session: Database session
        settings: Application settings
        github_sso: GitHub SSO instance

    Returns:
        Redirect to frontend dashboard or login with error

    Raises:
        HTTPException: If authentication fails
    """
    if not github_sso:
        return RedirectResponse(
            url=f"{settings.frontend_url}/login?error=GitHub+authentication+is+not+configured"
        )

    try:
        async with github_sso:
            openid = await github_sso.verify_and_process(request)

        if not openid:
            logger.warning("GitHub OAuth: No user data returned")
            return RedirectResponse(
                url=f"{settings.frontend_url}/login?error=Authentication+failed"
            )

        # FR-021: Check if required scopes were granted (email is required)
        if not openid.email:
            logger.warning("GitHub OAuth: Email not provided - required scope denied")
            return RedirectResponse(
                url=f"{settings.frontend_url}/login?error=Email+access+is+required.+Please+grant+email+permissions."
            )

        # Validate provider ID is present
        if not openid.id:
            logger.warning("GitHub OAuth: Provider ID not returned")
            return RedirectResponse(
                url=f"{settings.frontend_url}/login?error=Authentication+failed"
            )

        # Store validated values to satisfy type checker
        provider_id: str = openid.id
        user_email: str = openid.email
        display_name: str = openid.display_name or user_email.split("@")[0]

        user_service = UserService(session)

        # Check if user exists by provider ID
        user = user_service.get_by_provider(AuthProvider.GITHUB, provider_id)

        if not user:
            # Check if email is already registered (FR-020)
            existing = user_service.get_by_email(user_email)
            if existing:
                logger.info(f"GitHub OAuth: Email {user_email} already registered")
                return RedirectResponse(
                    url=f"{settings.frontend_url}/login?error=Email+already+registered+with+different+auth+method"
                )

            # Create new user
            user, error = user_service.create_oauth_user(
                email=user_email,
                display_name=display_name,
                provider=AuthProvider.GITHUB,
                provider_id=provider_id,
            )
            if error or user is None:
                logger.error(f"GitHub OAuth: Failed to create user - {error}")
                return RedirectResponse(
                    url=f"{settings.frontend_url}/login?error={(error or 'User creation failed').replace(' ', '+')}"
                )
            logger.info(f"GitHub OAuth: Created user {user.email}")

        # At this point user is guaranteed to be set with a valid ID
        assert user is not None
        assert user.id is not None

        # Create JWT and set cookie
        token = create_access_token(user.id)
        redirect_response = RedirectResponse(
            url=f"{settings.frontend_url}/dashboard", status_code=302
        )
        redirect_response.set_cookie(
            key="token",
            value=token,
            httponly=True,
            secure=False,  # Set to True in production with HTTPS
            samesite="lax",
            max_age=settings.jwt_expire_days * 24 * 60 * 60,
        )

        logger.info(f"GitHub OAuth: User {user.email} logged in")
        return redirect_response

    except Exception as e:
        logger.exception(f"GitHub OAuth error: {e}")
        return RedirectResponse(
            url=f"{settings.frontend_url}/login?error=Authentication+failed"
        )


# T039: Google OAuth endpoints
@router.get("/google/login")
async def google_login(
    google_sso: Annotated[GoogleSSO | None, Depends(get_google_sso)],
):
    """Initiate Google OAuth login.

    Redirects to Google consent screen for authentication.

    Args:
        settings: Application settings
        google_sso: Google SSO instance

    Returns:
        Redirect to Google OAuth consent screen

    Raises:
        HTTPException: If Google OAuth is not configured
    """
    if not google_sso:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google authentication is not configured",
        )
    async with google_sso:
        return await google_sso.get_login_redirect()


@router.get("/google/callback")
async def google_callback(
    request: Request,
    session: SessionDep,
    settings: SettingsDep,
    google_sso: Annotated[GoogleSSO | None, Depends(get_google_sso)],
):
    """Google OAuth callback.

    Processes the OAuth callback, creates or retrieves user, and redirects to frontend.

    Args:
        request: FastAPI request with OAuth code
        response: FastAPI response for setting cookies
        session: Database session
        settings: Application settings
        google_sso: Google SSO instance

    Returns:
        Redirect to frontend dashboard or login with error

    Raises:
        HTTPException: If authentication fails
    """
    if not google_sso:
        return RedirectResponse(
            url=f"{settings.frontend_url}/login?error=Google+authentication+is+not+configured"
        )

    try:
        async with google_sso:
            openid = await google_sso.verify_and_process(request)

        if not openid:
            logger.warning("Google OAuth: No user data returned")
            return RedirectResponse(
                url=f"{settings.frontend_url}/login?error=Authentication+failed"
            )

        # FR-021: Check if required scopes were granted (email is required)
        if not openid.email:
            logger.warning("Google OAuth: Email not provided - required scope denied")
            return RedirectResponse(
                url=f"{settings.frontend_url}/login?error=Email+access+is+required.+Please+grant+email+permissions."
            )

        # Validate provider ID is present
        if not openid.id:
            logger.warning("Google OAuth: Provider ID not returned")
            return RedirectResponse(
                url=f"{settings.frontend_url}/login?error=Authentication+failed"
            )

        # Store validated values to satisfy type checker
        provider_id: str = openid.id
        user_email: str = openid.email
        display_name: str = openid.display_name or user_email.split("@")[0]

        user_service = UserService(session)

        # Check if user exists by provider ID
        user = user_service.get_by_provider(AuthProvider.GOOGLE, provider_id)

        if not user:
            # Check if email is already registered (FR-020)
            existing = user_service.get_by_email(user_email)
            if existing:
                logger.info(f"Google OAuth: Email {user_email} already registered")
                return RedirectResponse(
                    url=f"{settings.frontend_url}/login?error=Email+already+registered+with+different+auth+method"
                )

            # Create new user
            user, error = user_service.create_oauth_user(
                email=user_email,
                display_name=display_name,
                provider=AuthProvider.GOOGLE,
                provider_id=provider_id,
            )
            if error or user is None:
                logger.error(f"Google OAuth: Failed to create user - {error}")
                return RedirectResponse(
                    url=f"{settings.frontend_url}/login?error={(error or 'User creation failed').replace(' ', '+')}"
                )
            logger.info(f"Google OAuth: Created user {user.email}")

        # At this point user is guaranteed to be set with a valid ID
        assert user is not None
        assert user.id is not None

        # Create JWT and set cookie
        token = create_access_token(user.id)
        redirect_response = RedirectResponse(
            url=f"{settings.frontend_url}/dashboard", status_code=302
        )
        redirect_response.set_cookie(
            key="token",
            value=token,
            httponly=True,
            secure=False,  # Set to True in production with HTTPS
            samesite="lax",
            max_age=settings.jwt_expire_days * 24 * 60 * 60,
        )

        logger.info(f"Google OAuth: User {user.email} logged in")
        return redirect_response

    except Exception as e:
        logger.exception(f"Google OAuth error: {e}")
        return RedirectResponse(
            url=f"{settings.frontend_url}/login?error=Authentication+failed"
        )
