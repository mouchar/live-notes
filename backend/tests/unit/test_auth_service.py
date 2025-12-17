"""Unit tests for auth service."""

import pytest
from datetime import datetime, timedelta

from src.services.auth import (
    create_access_token,
    verify_token,
    hash_password,
    verify_password,
    validate_email,
    validate_password_strength,
)
from src.config import get_settings


class TestPasswordHashing:
    """Tests for password hashing functions."""

    def test_hash_password(self):
        """Should hash password with argon2."""
        password = "securepassword123"
        hashed = hash_password(password)
        assert hashed != password
        assert hashed.startswith("$argon2")

    def test_verify_password_correct(self):
        """Should verify correct password."""
        password = "securepassword123"
        hashed = hash_password(password)
        assert verify_password(password, hashed) is True

    def test_verify_password_incorrect(self):
        """Should reject incorrect password."""
        password = "securepassword123"
        hashed = hash_password(password)
        assert verify_password("wrongpassword", hashed) is False

    def test_hash_password_unique(self):
        """Should generate unique hashes for same password (salt)."""
        password = "securepassword123"
        hash1 = hash_password(password)
        hash2 = hash_password(password)
        assert hash1 != hash2  # Different salts


class TestJWT:
    """Tests for JWT token functions."""

    def test_create_access_token(self):
        """Should create valid JWT token."""
        user_id = 123
        token = create_access_token(user_id)
        assert token is not None
        assert isinstance(token, str)

    def test_verify_token_valid(self):
        """Should verify and decode valid token."""
        user_id = 123
        token = create_access_token(user_id)
        decoded_id = verify_token(token)
        assert decoded_id == user_id

    def test_verify_token_invalid(self):
        """Should return None for invalid token."""
        result = verify_token("invalid-token")
        assert result is None

    def test_verify_token_expired(self):
        """Should return None for expired token."""
        from jose import jwt

        settings = get_settings()
        expire = datetime.utcnow() - timedelta(days=1)
        payload = {"sub": 123, "exp": expire}
        expired_token = jwt.encode(
            payload, settings.secret_key, algorithm=settings.jwt_algorithm
        )
        result = verify_token(expired_token)
        assert result is None

    def test_token_expiration(self):
        """Token should have correct expiration time (1 week)."""
        from jose import jwt
        from datetime import timezone

        settings = get_settings()
        token = create_access_token(123)
        payload = jwt.decode(
            token, settings.secret_key, algorithms=[settings.jwt_algorithm]
        )
        exp = datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
        now = datetime.now(timezone.utc)
        # Should expire in approximately 7 days (6-7 due to timing)
        diff = exp - now
        assert 6 <= diff.days <= 7


class TestValidation:
    """Tests for validation functions."""

    def test_validate_email_valid(self):
        """Should accept valid email formats."""
        assert validate_email("user@example.com") is True
        assert validate_email("user.name@domain.org") is True
        assert validate_email("user+tag@example.co.uk") is True

    def test_validate_email_invalid(self):
        """Should reject invalid email formats."""
        assert validate_email("not-an-email") is False
        assert validate_email("missing@domain") is False
        assert validate_email("@nodomain.com") is False
        assert validate_email("spaces in@email.com") is False
        assert validate_email("") is False

    def test_validate_password_strength_valid(self):
        """Should accept passwords with 8+ characters."""
        assert validate_password_strength("12345678") is True
        assert validate_password_strength("password123") is True
        assert validate_password_strength("a" * 100) is True

    def test_validate_password_strength_invalid(self):
        """Should reject passwords under 8 characters."""
        assert validate_password_strength("1234567") is False
        assert validate_password_strength("short") is False
        assert validate_password_strength("") is False
