"""Contract tests for DELETE /users/me endpoint."""

import pytest
from starlette.testclient import TestClient

from src.models import Note, User


class TestUsersDelete:
    """Tests for user account deletion (FR-015)."""

    def test_delete_account_success(
        self, authenticated_client: TestClient, test_user, session
    ):
        """Should delete user account and return 204."""
        user_id = test_user.id

        response = authenticated_client.delete("/users/me")
        assert response.status_code == 204

        # Verify user is deleted
        session.expire_all()
        deleted_user = session.get(User, user_id)
        assert deleted_user is None

    def test_delete_account_clears_cookie(
        self, authenticated_client: TestClient, test_user, session
    ):
        """Should clear auth cookie after account deletion."""
        response = authenticated_client.delete("/users/me")
        assert response.status_code == 204

        # Check cookie is cleared
        token_cookie = response.cookies.get("token")
        assert token_cookie is None or token_cookie == ""

    def test_delete_account_cascades_notes(
        self, authenticated_client: TestClient, test_user, session
    ):
        """Should delete all user's notes when account is deleted."""
        from datetime import datetime

        # Create notes for the user
        for i in range(3):
            note = Note(
                title=f"Note {i}",
                content=f"Content {i}",
                user_id=test_user.id,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            )
            session.add(note)
        session.commit()

        # Delete account
        response = authenticated_client.delete("/users/me")
        assert response.status_code == 204

        # Verify notes are deleted
        session.expire_all()
        from sqlmodel import select

        remaining_notes = session.exec(
            select(Note).where(Note.user_id == test_user.id)
        ).all()
        assert len(remaining_notes) == 0

    def test_delete_account_unauthenticated(self, client: TestClient):
        """Should return 401 when not authenticated."""
        response = client.delete("/users/me")
        assert response.status_code == 401
