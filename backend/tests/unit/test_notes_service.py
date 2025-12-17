"""Unit tests for notes service."""

import pytest
from datetime import datetime, timezone
from sqlmodel import Session

from src.models import Note, User, AuthProvider
from src.services.notes import NotesService


class TestNotesService:
    """Tests for notes service."""

    @pytest.fixture(name="user")
    def user_fixture(self, session: Session) -> User:
        """Create a test user."""
        user = User(
            email="test@example.com",
            display_name="Test User",
            auth_provider=AuthProvider.EMAIL,
            hashed_password="hashed",
        )
        session.add(user)
        session.commit()
        session.refresh(user)
        return user

    @pytest.fixture(name="service")
    def service_fixture(self, session: Session) -> NotesService:
        """Create notes service instance."""
        return NotesService(session)

    def test_create_note(self, service: NotesService, user: User):
        """Should create a note."""
        note = service.create(
            user_id=user.id,
            title="Test Note",
            content="Test content",
        )
        assert note.id is not None
        assert note.title == "Test Note"
        assert note.content == "Test content"
        assert note.user_id == user.id

    def test_get_note_by_id(self, service: NotesService, user: User, session: Session):
        """Should get note by ID."""
        note = Note(title="Test", content="Content", user_id=user.id)
        session.add(note)
        session.commit()
        session.refresh(note)

        found = service.get_by_id(note.id)
        assert found is not None
        assert found.id == note.id
        assert found.title == "Test"

    def test_get_note_not_found(self, service: NotesService):
        """Should return None for non-existent note."""
        found = service.get_by_id(99999)
        assert found is None

    def test_update_note(self, service: NotesService, user: User, session: Session):
        """Should update note fields."""
        note = Note(title="Original", content="Original", user_id=user.id)
        session.add(note)
        session.commit()
        session.refresh(note)

        updated = service.update(note, title="Updated", content="New content")
        assert updated.title == "Updated"
        assert updated.content == "New content"

    def test_update_note_partial(self, service: NotesService, user: User, session: Session):
        """Should update only specified fields."""
        note = Note(title="Original", content="Original", user_id=user.id)
        session.add(note)
        session.commit()
        session.refresh(note)

        updated = service.update(note, title="Updated")
        assert updated.title == "Updated"
        assert updated.content == "Original"  # Unchanged

    def test_delete_note(self, service: NotesService, user: User, session: Session):
        """Should delete note."""
        note = Note(title="To Delete", content="Content", user_id=user.id)
        session.add(note)
        session.commit()
        session.refresh(note)
        note_id = note.id

        service.delete(note)
        assert service.get_by_id(note_id) is None

    def test_list_notes_by_user(self, service: NotesService, user: User, session: Session):
        """Should list notes for specific user."""
        # Create notes for user
        for i in range(3):
            note = Note(title=f"Note {i}", content=f"Content {i}", user_id=user.id)
            session.add(note)
        session.commit()

        notes = service.list_by_user(user.id)
        assert len(notes) == 3

    def test_list_notes_excludes_other_users(
        self, service: NotesService, user: User, session: Session
    ):
        """Should only return notes owned by the user."""
        # Create note for user
        user_note = Note(title="My Note", content="Mine", user_id=user.id)
        session.add(user_note)

        # Create other user and their note
        other_user = User(
            email="other@example.com",
            display_name="Other",
            auth_provider=AuthProvider.EMAIL,
            hashed_password="hashed",
        )
        session.add(other_user)
        session.commit()
        session.refresh(other_user)

        other_note = Note(title="Their Note", content="Theirs", user_id=other_user.id)
        session.add(other_note)
        session.commit()

        notes = service.list_by_user(user.id)
        assert len(notes) == 1
        assert notes[0].title == "My Note"
