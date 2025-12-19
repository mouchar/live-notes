"""Contract tests for DELETE /notes/{id} endpoint."""

import pytest
from starlette.testclient import TestClient

from src.models.note import Note


class TestNotesDelete:
    """Tests for deleting notes (FR-011)."""

    @pytest.fixture
    def test_note(self, _authenticated_client: TestClient, session, test_user) -> Note:
        """Create a note for testing."""
        from datetime import datetime

        note = Note(
            title="Test Note",
            content="Test content",
            user_id=test_user.id,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )
        session.add(note)
        session.commit()
        session.refresh(note)
        return note

    def test_delete_note_success(
        self, authenticated_client: TestClient, test_note: Note, session
    ):
        """Should delete note and return 204 No Content."""
        response = authenticated_client.delete(f"/notes/{test_note.id}")
        assert response.status_code == 204

        # Verify note is deleted
        session.expire_all()
        deleted = session.get(Note, test_note.id)
        assert deleted is None

    def test_delete_note_not_found(self, authenticated_client: TestClient):
        """Should return 404 for non-existent note."""
        response = authenticated_client.delete("/notes/99999")
        assert response.status_code == 404
        data = response.json()
        assert "detail" in data

    def test_delete_note_other_user(
        self, authenticated_client: TestClient, session
    ):
        """Should return 404 when deleting another user's note."""
        from datetime import datetime

        from src.models.user import User

        # Create another user and their note
        other_user = User(
            email="other@example.com",
            display_name="Other User",
            auth_provider="email",
            password_hash="hashed",
        )
        session.add(other_user)
        session.commit()
        session.refresh(other_user)

        other_note = Note(
            title="Other's Note",
            content="Not yours",
            user_id=other_user.id,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )
        session.add(other_note)
        session.commit()
        session.refresh(other_note)

        # Try to delete
        response = authenticated_client.delete(f"/notes/{other_note.id}")
        assert response.status_code == 404  # Returns 404 for security

    def test_delete_note_unauthenticated(self, client: TestClient):
        """Should return 401 when not authenticated."""
        response = client.delete("/notes/1")
        assert response.status_code == 401
