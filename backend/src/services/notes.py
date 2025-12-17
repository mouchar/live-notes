"""Notes service for CRUD operations."""

from datetime import datetime, timezone

from sqlmodel import Session, select, col

from src.models import Note
from src.models.note import MAX_NOTE_SIZE


class NotesService:
    """Service for note CRUD operations."""

    def __init__(self, session: Session):
        """Initialize notes service with database session."""
        self.session = session

    def create(self, user_id: int, title: str, content: str = "") -> Note:
        """Create a new note.

        Args:
            user_id: Owner's user ID
            title: Note title
            content: Markdown content (default empty)

        Returns:
            Created note
        """
        note = Note(
            user_id=user_id,
            title=title,
            content=content,
            created_at=datetime.now(timezone.utc),
            updated_at=datetime.now(timezone.utc),
        )
        self.session.add(note)
        self.session.commit()
        self.session.refresh(note)
        return note

    def get_by_id(self, note_id: int) -> Note | None:
        """Get note by ID.

        Args:
            note_id: Note ID to look up

        Returns:
            Note if found, None otherwise
        """
        return self.session.get(Note, note_id)

    def update(
        self,
        note: Note,
        title: str | None = None,
        content: str | None = None,
    ) -> Note:
        """Update note fields.

        Args:
            note: Note to update
            title: New title (if provided)
            content: New content (if provided)

        Returns:
            Updated note
        """
        if title is not None:
            note.title = title
        if content is not None:
            note.content = content
        note.updated_at = datetime.now(timezone.utc)
        self.session.add(note)
        self.session.commit()
        self.session.refresh(note)
        return note

    def delete(self, note: Note) -> None:
        """Delete a note.

        Args:
            note: Note to delete
        """
        self.session.delete(note)
        self.session.commit()

    def list_by_user(
        self,
        user_id: int,
        search: str | None = None,
        sort_by: str = "updated_at",
        order: str = "desc",
        limit: int = 50,
        offset: int = 0,
    ) -> list[Note]:
        """List notes for a user with optional filtering.

        Args:
            user_id: Owner's user ID
            search: Optional search term for title (case-insensitive)
            sort_by: Field to sort by (updated_at, created_at, title)
            order: Sort order (asc, desc)
            limit: Maximum notes to return
            offset: Number of notes to skip

        Returns:
            List of notes matching criteria
        """
        query = select(Note).where(Note.user_id == user_id)

        # Apply search filter
        if search:
            query = query.where(col(Note.title).ilike(f"%{search}%"))

        # Apply sorting
        sort_column = getattr(Note, sort_by, Note.updated_at)
        if order == "desc":
            query = query.order_by(col(sort_column).desc())
        else:
            query = query.order_by(col(sort_column).asc())

        # Apply pagination
        query = query.offset(offset).limit(limit)

        return list(self.session.exec(query).all())

    def count_by_user(self, user_id: int, search: str | None = None) -> int:
        """Count notes for a user.

        Args:
            user_id: Owner's user ID
            search: Optional search term for title

        Returns:
            Total count of matching notes
        """
        query = select(Note).where(Note.user_id == user_id)
        if search:
            query = query.where(col(Note.title).ilike(f"%{search}%"))
        return len(list(self.session.exec(query).all()))


def validate_note_size(content: str) -> tuple[bool, str | None]:
    """Validate note content size (FR-012).

    Args:
        content: Note content to validate

    Returns:
        Tuple of (is_valid, error_message)
    """
    content_size = len(content.encode("utf-8"))
    if content_size > MAX_NOTE_SIZE:
        return False, "Text size limit exceeds 2 MiB."
    return True, None
