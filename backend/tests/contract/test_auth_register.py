"""Contract tests for POST /auth/register endpoint."""

import pytest
from fastapi.testclient import TestClient


class TestAuthRegister:
    """Tests for user registration endpoint."""

    def test_register_success(self, client: TestClient):
        """Should register a new user with valid data."""
        response = client.post(
            "/auth/register",
            json={
                "email": "newuser@example.com",
                "display_name": "New User",
                "password": "securepassword123",
            },
        )
        assert response.status_code == 201
        data = response.json()
        assert data["email"] == "newuser@example.com"
        assert data["display_name"] == "New User"
        assert data["auth_provider"] == "email"
        assert "id" in data
        assert "created_at" in data
        # Should set auth cookie
        assert "token" in response.cookies

    def test_register_invalid_email(self, client: TestClient):
        """Should reject registration with invalid email format."""
        response = client.post(
            "/auth/register",
            json={
                "email": "not-an-email",
                "display_name": "Test User",
                "password": "securepassword123",
            },
        )
        assert response.status_code == 400
        assert "email" in response.json()["detail"].lower()

    def test_register_weak_password(self, client: TestClient):
        """Should reject registration with password under 8 characters."""
        response = client.post(
            "/auth/register",
            json={
                "email": "test@example.com",
                "display_name": "Test User",
                "password": "short",
            },
        )
        # Can be 400 (custom validation) or 422 (Pydantic validation)
        assert response.status_code in [400, 422]

    def test_register_duplicate_email(self, client: TestClient, test_user):
        """Should reject registration with existing email."""
        response = client.post(
            "/auth/register",
            json={
                "email": test_user.email,  # Already exists
                "display_name": "Another User",
                "password": "securepassword123",
            },
        )
        assert response.status_code == 400
        assert "email" in response.json()["detail"].lower()

    def test_register_missing_fields(self, client: TestClient):
        """Should reject registration with missing required fields."""
        response = client.post(
            "/auth/register",
            json={"email": "test@example.com"},  # Missing display_name and password
        )
        assert response.status_code == 422  # Validation error

    def test_register_empty_display_name(self, client: TestClient):
        """Should reject registration with empty display name."""
        response = client.post(
            "/auth/register",
            json={
                "email": "test@example.com",
                "display_name": "",
                "password": "securepassword123",
            },
        )
        assert response.status_code == 422 or response.status_code == 400
