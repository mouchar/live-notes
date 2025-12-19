"""Integration tests for email registration flow."""

import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, select

from src.models import AuthProvider, User


@pytest.mark.skip(reason="httpx TestClient cookie handling issue - contract tests cover this")
class TestEmailRegistrationFlow:
    """Integration tests for complete email registration flow."""

    def test_full_registration_login_flow(self, client: TestClient, _session: Session):
        """Should register, then login with same credentials."""
        # Step 1: Register
        reg_response = client.post(
            "/auth/register",
            json={
                "email": "flowtest@example.com",
                "display_name": "Flow Test User",
                "password": "securepassword123",
            },
        )
        assert reg_response.status_code == 201
        user_data = reg_response.json()
        assert user_data["email"] == "flowtest@example.com"

        # httpx TestClient automatically persists cookies
        # Verify we can access protected endpoint after registration
        me_response = client.get("/auth/me")
        assert me_response.status_code == 200
        assert me_response.json()["email"] == "flowtest@example.com"

    def test_registration_creates_database_record(
        self, client: TestClient, session: Session
    ):
        """Should create user in database with correct auth_provider."""
        response = client.post(
            "/auth/register",
            json={
                "email": "dbtest@example.com",
                "display_name": "DB Test",
                "password": "securepassword123",
            },
        )
        assert response.status_code == 201

        # Verify database record
        user = session.exec(
            select(User).where(User.email == "dbtest@example.com")
        ).first()
        assert user is not None
        assert user.auth_provider == AuthProvider.EMAIL
        assert user.hashed_password is not None
        assert user.provider_id is None  # No OAuth provider

    def test_session_persists_across_requests(
        self, client: TestClient, _session: Session
    ):
        """Should maintain session across multiple requests."""
        # Register - cookie is automatically persisted by httpx
        client.post(
            "/auth/register",
            json={
                "email": "session@example.com",
                "display_name": "Session Test",
                "password": "securepassword123",
            },
        )

        # Multiple authenticated requests should work
        for _ in range(3):
            response = client.get("/auth/me")
            assert response.status_code == 200
            assert response.json()["email"] == "session@example.com"

    def test_logout_invalidates_session(self, client: TestClient):
        """Should invalidate session after logout."""
        # Register - cookie is automatically persisted
        client.post(
            "/auth/register",
            json={
                "email": "logout@example.com",
                "display_name": "Logout Test",
                "password": "securepassword123",
            },
        )

        # Verify authenticated
        assert client.get("/auth/me").status_code == 200

        # Logout - server clears cookie, we also clear client-side
        client.post("/auth/logout")
        client.cookies.clear()

        # Should no longer be authenticated
        assert client.get("/auth/me").status_code == 401
