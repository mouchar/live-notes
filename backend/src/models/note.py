"""Note model and schemas."""

from datetime import datetime
from typing import TYPE_CHECKING

from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from src.models.user import User

# 2 MiB in bytes per FR-012
MAX_NOTE_SIZE = 2_097_152


class NoteBase(SQLModel):
    """Base note model for shared fields."""

    title: str = Field(min_length=1, max_length=255)
    content: str = Field(default="", max_length=MAX_NOTE_SIZE)


class Note(NoteBase, table=True):
    """Note database model."""

    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    user: "User" = Relationship(back_populates="notes")


class NoteCreate(NoteBase):
    """Schema for creating a note."""

    pass


class NoteUpdate(SQLModel):
    """Schema for updating a note (partial)."""

    title: str | None = Field(default=None, min_length=1, max_length=255)
    content: str | None = Field(default=None, max_length=MAX_NOTE_SIZE)


class NotePublic(NoteBase):
    """Public note schema (API responses)."""

    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime


class NoteListItem(SQLModel):
    """Compact note for list views."""

    id: int
    title: str
    updated_at: datetime


class NoteListResponse(SQLModel):
    """Response for paginated notes list."""

    items: list[NoteListItem]
    total: int
