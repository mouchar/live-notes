"""Contract tests for GET /notes/{id} endpoint."""

import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session

from src.models import Note


class TestNotesGet:
    """Tests for getting a single note."""

    @pytest.fixture(name="test_note")
    def test_note_fixture(self, session: Session, test_user) -> Note:
        """Create a test note."""
        note = Note(
            title="Test Note",
            content="# Test Content\n\nSome markdown here.",
            user_id=test_user.id,
        )
        session.add(note)
        session.commit()
        session.refresh(note)
        return note

    def test_get_note_success(self, authenticated_client: TestClient, test_note: Note):
        """Should return note when user is owner."""
        response = authenticated_client.get(f"/notes/{test_note.id}")
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == test_note.id
        assert data["title"] == "Test Note"
        assert data["content"] == "# Test Content\n\nSome markdown here."
        assert "created_at" in data
        assert "updated_at" in data

    def test_get_note_not_found(self, authenticated_client: TestClient):
        """Should return 404 for non-existent note."""
        response = authenticated_client.get("/notes/99999")
        assert response.status_code == 404

    def test_get_note_unauthenticated(self, client: TestClient, test_note: Note):
        """Should return 401 when not authenticated."""
        response = client.get(f"/notes/{test_note.id}")
        assert response.status_code == 401

    def test_get_note_wrong_owner(
        self, authenticated_client: TestClient, session: Session
    ):
        """Should return 403 when note belongs to another user (FR-013)."""
        # Create a note owned by a different user
        from src.models import User, AuthProvider

        other_user = User(
            email="other@example.com",
            display_name="Other User",
            auth_provider=AuthProvider.EMAIL,
            hashed_password="hashed",
        )
        session.add(other_user)
        session.commit()
        session.refresh(other_user)

        other_note = Note(
            title="Other's Note",
            content="Private content",
            user_id=other_user.id,
        )
        session.add(other_note)
        session.commit()
        session.refresh(other_note)

        response = authenticated_client.get(f"/notes/{other_note.id}")
        assert response.status_code == 403
