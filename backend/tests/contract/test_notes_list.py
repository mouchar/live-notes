"""Contract tests for GET /notes endpoint (list notes)."""

import pytest
from starlette.testclient import TestClient

from src.models.note import Note


class TestNotesList:
    """Tests for listing notes (FR-010)."""

    def test_list_notes_empty(self, authenticated_client: TestClient):
        """Should return empty list when user has no notes."""
        response = authenticated_client.get("/notes")
        assert response.status_code == 200
        data = response.json()
        assert data["items"] == []
        assert data["total"] == 0

    def test_list_notes_success(
        self, authenticated_client: TestClient, session, test_user
    ):
        """Should return list of user's notes."""
        from datetime import datetime

        # Create test notes
        notes = []
        for i in range(3):
            note = Note(
                title=f"Note {i}",
                content=f"Content {i}",
                user_id=test_user.id,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            )
            session.add(note)
            notes.append(note)
        session.commit()
        for note in notes:
            session.refresh(note)

        response = authenticated_client.get("/notes")
        assert response.status_code == 200
        data = response.json()
        assert len(data["items"]) == 3
        assert data["total"] == 3

        # Check list item structure (compact - no content)
        for item in data["items"]:
            assert "id" in item
            assert "title" in item
            assert "updated_at" in item
            assert "content" not in item  # List view shouldn't include content

    def test_list_notes_only_own_notes(
        self, authenticated_client: TestClient, session, test_user
    ):
        """Should only return notes belonging to current user."""
        from datetime import datetime

        from src.models.user import User

        # Create another user with notes
        other_user = User(
            email="other@example.com",
            display_name="Other User",
            auth_provider="email",
            password_hash="hashed",
        )
        session.add(other_user)
        session.commit()
        session.refresh(other_user)

        # Add notes for both users
        own_note = Note(
            title="My Note",
            content="Mine",
            user_id=test_user.id,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )
        other_note = Note(
            title="Other's Note",
            content="Not mine",
            user_id=other_user.id,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )
        session.add_all([own_note, other_note])
        session.commit()

        response = authenticated_client.get("/notes")
        assert response.status_code == 200
        data = response.json()
        assert len(data["items"]) == 1
        assert data["total"] == 1
        assert data["items"][0]["title"] == "My Note"

    def test_list_notes_ordered_by_updated(
        self, authenticated_client: TestClient, session, test_user
    ):
        """Should return notes ordered by updated_at descending."""
        from datetime import datetime, timedelta

        now = datetime.utcnow()

        # Create notes with different update times
        notes_data = [
            ("Old Note", now - timedelta(days=2)),
            ("New Note", now),
            ("Middle Note", now - timedelta(days=1)),
        ]

        for title, updated_at in notes_data:
            note = Note(
                title=title,
                content="Content",
                user_id=test_user.id,
                created_at=now - timedelta(days=2),
                updated_at=updated_at,
            )
            session.add(note)
        session.commit()

        response = authenticated_client.get("/notes")
        assert response.status_code == 200
        data = response.json()
        assert len(data["items"]) == 3
        assert data["total"] == 3

        # Should be ordered newest first
        assert data["items"][0]["title"] == "New Note"
        assert data["items"][1]["title"] == "Middle Note"
        assert data["items"][2]["title"] == "Old Note"

    def test_list_notes_unauthenticated(self, client: TestClient):
        """Should return 401 when not authenticated."""
        response = client.get("/notes")
        assert response.status_code == 401
