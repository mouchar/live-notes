# Data Model: Markdown Notes Application

**Feature**: 001-markdown-notes-app
**Date**: 2025-12-17

## Entities

### User

Represents an authenticated individual who owns notes.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | integer | PK, auto-increment | Unique identifier |
| email | string(255) | unique, not null, indexed | User's email address |
| display_name | string(255) | not null | Display name (from OAuth or registration) |
| hashed_password | string(255) | nullable | Bcrypt hash (null for OAuth users) |
| auth_provider | enum | not null | 'github', 'google', or 'email' |
| provider_id | string(255) | nullable, indexed | OAuth provider's user ID |
| created_at | datetime | not null, default now | Account creation timestamp |
| updated_at | datetime | not null, auto-update | Last modification timestamp |

**Validation Rules**:
- Email must be valid format (RFC 5322)
- display_name: 1-255 characters
- hashed_password required when auth_provider = 'email'
- provider_id required when auth_provider in ('github', 'google')

**Indexes**:
- `idx_user_email` on (email) - unique
- `idx_user_provider` on (auth_provider, provider_id) - for OAuth lookups

### Note

Represents a Markdown document owned by a user.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | integer | PK, auto-increment | Unique identifier |
| user_id | integer | FK → user.id, not null, indexed | Owner of the note |
| title | string(255) | not null | Note title |
| content | text | not null, max 2,097,152 bytes | Markdown content (2 MiB max) |
| created_at | datetime | not null, default now | Creation timestamp |
| updated_at | datetime | not null, auto-update | Last modification timestamp |

**Validation Rules**:
- title: 1-255 characters, not empty
- content: 0 to 2,097,152 bytes (2 MiB per FR-012)
- user_id must reference existing user

**Indexes**:
- `idx_note_user_id` on (user_id) - for listing user's notes
- `idx_note_updated_at` on (user_id, updated_at DESC) - for sorted listing

## Relationships

```
User (1) ──────< Note (many)
  │                │
  └── id ←─────── user_id
```

- One User has zero or more Notes
- One Note belongs to exactly one User
- Deleting a User cascades to delete all their Notes

## SQLModel Implementation

```python
from datetime import datetime
from enum import Enum
from sqlmodel import Field, Relationship, SQLModel


class AuthProvider(str, Enum):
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

    notes: list["Note"] = Relationship(back_populates="user", cascade_delete=True)


class UserCreate(SQLModel):
    """Schema for creating a user via email registration."""
    email: str = Field(max_length=255)
    display_name: str = Field(max_length=255)
    password: str = Field(min_length=8)


class UserPublic(UserBase):
    """Public user schema (API responses)."""
    id: int
    created_at: datetime


class NoteBase(SQLModel):
    """Base note model for shared fields."""
    title: str = Field(max_length=255)
    content: str = Field(default="", max_length=2_097_152)


class Note(NoteBase, table=True):
    """Note database model."""
    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    user: User | None = Relationship(back_populates="notes")


class NoteCreate(NoteBase):
    """Schema for creating a note."""
    pass


class NoteUpdate(SQLModel):
    """Schema for updating a note (partial)."""
    title: str | None = None
    content: str | None = Field(default=None, max_length=2_097_152)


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
```

## State Transitions

### User Authentication States

```
┌──────────────┐
│ Unauthenticated │
└──────┬───────┘
       │ Login/Register
       ▼
┌──────────────┐
│ Authenticated  │
└──────┬───────┘
       │ Logout / Token Expiry
       ▼
┌──────────────┐
│ Unauthenticated │
└──────────────┘
```

### Note Lifecycle

```
┌────────┐  create   ┌────────┐  update   ┌────────┐
│ (none) │ ────────► │ Active │ ────────► │ Active │
└────────┘           └────┬───┘           └────────┘
                         │ delete
                         ▼
                    ┌────────┐
                    │ Deleted│
                    └────────┘
```

Notes are hard-deleted (no soft delete/archive in MVP).

## Migration Strategy

Initial schema creation via SQLModel's `create_all()`:

```python
from sqlmodel import SQLModel, create_engine

engine = create_engine("sqlite:///./data/notes.db")

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)
```

For future migrations, consider Alembic integration.
