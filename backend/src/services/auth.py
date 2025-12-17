"""Authentication service for JWT tokens and password handling."""

import re
from datetime import datetime, timedelta

from jose import JWTError, jwt
from pwdlib import PasswordHash

from src.config import get_settings

# Password hasher using Argon2
password_hasher = PasswordHash.recommended()


def hash_password(password: str) -> str:
    """Hash a password using Argon2.

    Args:
        password: Plain text password

    Returns:
        Hashed password string
    """
    return password_hasher.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash.

    Args:
        plain_password: Plain text password to verify
        hashed_password: Stored hash to verify against

    Returns:
        True if password matches, False otherwise
    """
    return password_hasher.verify(plain_password, hashed_password)


def create_access_token(user_id: int) -> str:
    """Create a JWT access token.

    Args:
        user_id: User ID to encode in token

    Returns:
        Encoded JWT token string
    """
    settings = get_settings()
    expire = datetime.utcnow() + timedelta(days=settings.jwt_expire_days)
    to_encode = {"sub": str(user_id), "exp": expire}  # sub must be string
    return jwt.encode(to_encode, settings.secret_key, algorithm=settings.jwt_algorithm)


def verify_token(token: str) -> int | None:
    """Verify and decode a JWT token.

    Args:
        token: JWT token string to verify

    Returns:
        User ID from token if valid, None otherwise
    """
    settings = get_settings()
    try:
        payload = jwt.decode(
            token, settings.secret_key, algorithms=[settings.jwt_algorithm]
        )
        user_id = payload.get("sub")
        if user_id is None:
            return None
        return int(user_id)  # Convert string back to int
    except (JWTError, ValueError):
        return None


def validate_email(email: str) -> bool:
    """Validate email format (FR-018).

    Args:
        email: Email address to validate

    Returns:
        True if valid email format, False otherwise
    """
    if not email:
        return False
    # Simple but effective email regex
    pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
    return bool(re.match(pattern, email))


def validate_password_strength(password: str) -> bool:
    """Validate password meets minimum requirements (FR-019).

    Requirements: minimum 8 characters

    Args:
        password: Password to validate

    Returns:
        True if password meets requirements, False otherwise
    """
    return len(password) >= 8
