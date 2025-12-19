"""Contract tests for PATCH /notes/{id} endpoint."""

import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session

from src.models import Note


class TestNotesUpdate:
    """Tests for updating notes."""

    @pytest.fixture(name="test_note")
    def test_note_fixture(self, session: Session, test_user) -> Note:
        """Create a test note."""
        note = Note(
            title="Original Title",
            content="Original content",
            user_id=test_user.id,
        )
        session.add(note)
        session.commit()
        session.refresh(note)
        return note

    def test_update_note_title(self, authenticated_client: TestClient, test_note: Note):
        """Should update note title."""
        response = authenticated_client.patch(
            f"/notes/{test_note.id}",
            json={"title": "Updated Title"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["title"] == "Updated Title"
        assert data["content"] == "Original content"  # Unchanged

    def test_update_note_content(self, authenticated_client: TestClient, test_note: Note):
        """Should update note content."""
        response = authenticated_client.patch(
            f"/notes/{test_note.id}",
            json={"content": "Updated content"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["title"] == "Original Title"  # Unchanged
        assert data["content"] == "Updated content"

    def test_update_note_both(self, authenticated_client: TestClient, test_note: Note):
        """Should update both title and content."""
        response = authenticated_client.patch(
            f"/notes/{test_note.id}",
            json={"title": "New Title", "content": "New content"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["title"] == "New Title"
        assert data["content"] == "New content"

    def test_update_note_updated_at_changes(
        self, authenticated_client: TestClient, test_note: Note
    ):
        """Should update updated_at timestamp."""
        original_updated = test_note.updated_at
        response = authenticated_client.patch(
            f"/notes/{test_note.id}",
            json={"title": "Modified"},
        )
        assert response.status_code == 200
        # updated_at should be different (or at least not older)
        new_updated = response.json()["updated_at"]
        assert new_updated >= str(original_updated)

    def test_update_note_not_found(self, authenticated_client: TestClient):
        """Should return 404 for non-existent note."""
        response = authenticated_client.patch(
            "/notes/99999",
            json={"title": "New Title"},
        )
        assert response.status_code == 404

    def test_update_note_unauthenticated(self, client: TestClient, test_note: Note):
        """Should return 401 when not authenticated."""
        response = client.patch(
            f"/notes/{test_note.id}",
            json={"title": "New Title"},
        )
        assert response.status_code == 401

    def test_update_note_wrong_owner(
        self, authenticated_client: TestClient, session: Session
    ):
        """Should return 403 when note belongs to another user (FR-013)."""
        from src.models import AuthProvider, User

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

        response = authenticated_client.patch(
            f"/notes/{other_note.id}",
            json={"title": "Trying to modify"},
        )
        assert response.status_code == 403

    def test_update_note_content_too_large(
        self, authenticated_client: TestClient, test_note: Note
    ):
        """Should reject update with content exceeding 2 MiB (FR-012)."""
        large_content = "x" * (2 * 1024 * 1024 + 1)
        response = authenticated_client.patch(
            f"/notes/{test_note.id}",
            json={"content": large_content},
        )
        # Pydantic's max_length constraint returns 422
        assert response.status_code in [400, 422]
