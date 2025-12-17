"""User model and schemas."""

from datetime import datetime
from enum import Enum
from typing import TYPE_CHECKING

from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from src.models.note import Note


class AuthProvider(str, Enum):
    """Authentication provider enum."""

    GITHUB = "github"
    GOOGLE = "google"
    EMAIL = "email"


class UserBase(SQLModel):
    """Base user model for shared fields."""

    email: str = Field(max_length=255, unique=True, index=True)
    display_name: str = Field(max_length=255)
    auth_provider: AuthProvider


class User(UserBase, table=True):
    """User database model."""

    id: int | None = Field(default=None, primary_key=True)
    hashed_password: str | None = Field(default=None, max_length=255)
    provider_id: str | None = Field(default=None, max_length=255, index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    notes: list["Note"] = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )


class UserCreate(SQLModel):
    """Schema for creating a user via email registration."""

    email: str = Field(max_length=255)
    display_name: str = Field(max_length=255)
    password: str = Field(min_length=8)


class UserPublic(SQLModel):
    """Public user schema (API responses)."""

    id: int
    email: str
    display_name: str
    auth_provider: AuthProvider
    created_at: datetime
