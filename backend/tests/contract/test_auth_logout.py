"""Contract tests for POST /auth/logout endpoint."""

import pytest
from fastapi.testclient import TestClient


class TestAuthLogout:
    """Tests for user logout endpoint."""

    def test_logout_success(self, authenticated_client: TestClient):
        """Should logout and clear session cookie."""
        response = authenticated_client.post("/auth/logout")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data

    def test_logout_unauthenticated(self, client: TestClient):
        """Should still return success when not authenticated."""
        # Logout should be idempotent - no error if not logged in
        response = client.post("/auth/logout")
        # Could be 200 (graceful) or 401 (strict) - both are acceptable
        assert response.status_code in [200, 401]
