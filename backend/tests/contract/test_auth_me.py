"""Contract tests for GET /auth/me endpoint."""

import pytest
from fastapi.testclient import TestClient

from src.models import User


class TestAuthMe:
    """Tests for current user endpoint."""

    def test_get_current_user_authenticated(
        self, authenticated_client: TestClient, test_user: User
    ):
        """Should return current user when authenticated."""
        response = authenticated_client.get("/auth/me")
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == test_user.id
        assert data["email"] == test_user.email
        assert data["display_name"] == test_user.display_name
        assert data["auth_provider"] == test_user.auth_provider.value
        assert "created_at" in data
        # Should NOT include sensitive fields
        assert "hashed_password" not in data
        assert "provider_id" not in data

    def test_get_current_user_unauthenticated(self, client: TestClient):
        """Should return 401 when not authenticated."""
        response = client.get("/auth/me")
        assert response.status_code == 401
        assert "not authenticated" in response.json()["detail"].lower()

    def test_get_current_user_invalid_token(self, client: TestClient):
        """Should return 401 with invalid token."""
        client.cookies.set("token", "invalid-token")
        response = client.get("/auth/me")
        assert response.status_code == 401

    def test_get_current_user_expired_token(self, client: TestClient, settings):
        """Should return 401 with expired token."""
        from datetime import datetime, timedelta
        from jose import jwt

        # Create an expired token
        expire = datetime.utcnow() - timedelta(days=1)
        payload = {"sub": 1, "exp": expire}
        expired_token = jwt.encode(
            payload, settings.secret_key, algorithm=settings.jwt_algorithm
        )

        client.cookies.set("token", expired_token)
        response = client.get("/auth/me")
        assert response.status_code == 401
