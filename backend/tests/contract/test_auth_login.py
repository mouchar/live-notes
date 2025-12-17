"""Contract tests for POST /auth/login endpoint."""

import pytest
from fastapi.testclient import TestClient

from src.models import User
from src.services.auth import hash_password


class TestAuthLogin:
    """Tests for user login endpoint."""

    @pytest.fixture(name="user_with_password")
    def user_with_password_fixture(self, session, test_user: User) -> User:
        """Create a test user with a known password."""
        test_user.hashed_password = hash_password("testpassword123")
        session.add(test_user)
        session.commit()
        session.refresh(test_user)
        return test_user

    def test_login_success(self, client: TestClient, user_with_password: User):
        """Should login with valid credentials."""
        response = client.post(
            "/auth/login",
            data={
                "username": user_with_password.email,
                "password": "testpassword123",
            },
        )
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == user_with_password.email
        assert data["display_name"] == user_with_password.display_name
        assert "token" in response.cookies

    def test_login_invalid_password(self, client: TestClient, user_with_password: User):
        """Should reject login with wrong password."""
        response = client.post(
            "/auth/login",
            data={
                "username": user_with_password.email,
                "password": "wrongpassword",
            },
        )
        assert response.status_code == 401
        assert "invalid" in response.json()["detail"].lower()

    def test_login_nonexistent_user(self, client: TestClient):
        """Should reject login for non-existent email."""
        response = client.post(
            "/auth/login",
            data={
                "username": "nonexistent@example.com",
                "password": "anypassword123",
            },
        )
        assert response.status_code == 401
        assert "invalid" in response.json()["detail"].lower()

    def test_login_missing_credentials(self, client: TestClient):
        """Should reject login with missing credentials."""
        response = client.post("/auth/login", data={})
        assert response.status_code == 422

    def test_login_form_urlencoded(self, client: TestClient, user_with_password: User):
        """Should accept form-urlencoded content type."""
        response = client.post(
            "/auth/login",
            data={
                "username": user_with_password.email,
                "password": "testpassword123",
            },
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )
        assert response.status_code == 200
