"""Notes CRUD endpoints."""

import logging
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, status

from src.api.deps import CurrentUser, SessionDep
from src.models import Note, NoteCreate, NoteListItem, NoteListResponse, NotePublic, NoteUpdate
from src.services.notes import NotesService, validate_note_size

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("", status_code=status.HTTP_201_CREATED, response_model=NotePublic)
async def create_note(
    note_data: NoteCreate,
    current_user: CurrentUser,
    session: SessionDep,
) -> Note:
    """Create a new note.

    Args:
        note_data: Note creation data
        current_user: Authenticated user
        session: Database session

    Returns:
        Created note

    Raises:
        HTTPException: If validation fails
    """
    # Validate content size (FR-012)
    is_valid, error = validate_note_size(note_data.content)
    if not is_valid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=error)

    service = NotesService(session)
    note = service.create(
        user_id=current_user.id,
        title=note_data.title,
        content=note_data.content,
    )

    logger.info(f"Note created: {note.id} by user {current_user.id}")
    return note


@router.get("", response_model=NoteListResponse)
async def list_notes(
    current_user: CurrentUser,
    session: SessionDep,
    search: Annotated[str | None, Query(description="Search notes by title")] = None,
    sort: Annotated[str, Query(description="Sort field")] = "updated_at",
    order: Annotated[str, Query(description="Sort order")] = "desc",
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> NoteListResponse:
    """List user's notes with optional filtering and pagination.

    Args:
        current_user: Authenticated user
        session: Database session
        search: Optional search term for title
        sort: Sort field (updated_at, created_at, title)
        order: Sort order (asc, desc)
        limit: Maximum notes to return
        offset: Number of notes to skip

    Returns:
        Paginated list of notes with total count
    """
    service = NotesService(session)
    notes = service.list_by_user(
        user_id=current_user.id,
        search=search,
        sort_by=sort,
        order=order,
        limit=limit,
        offset=offset,
    )
    total = service.count_by_user(user_id=current_user.id, search=search)

    items = [NoteListItem(id=n.id, title=n.title, updated_at=n.updated_at) for n in notes]
    return NoteListResponse(items=items, total=total)


@router.get("/{note_id}", response_model=NotePublic)
async def get_note(
    note_id: int,
    current_user: CurrentUser,
    session: SessionDep,
) -> Note:
    """Get a specific note.

    Args:
        note_id: Note ID
        current_user: Authenticated user
        session: Database session

    Returns:
        Note data

    Raises:
        HTTPException: If note not found or access denied
    """
    service = NotesService(session)
    note = service.get_by_id(note_id)

    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")

    # Check ownership (FR-013)
    if note.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    return note


@router.patch("/{note_id}", response_model=NotePublic)
async def update_note(
    note_id: int,
    note_data: NoteUpdate,
    current_user: CurrentUser,
    session: SessionDep,
) -> Note:
    """Update a note.

    Args:
        note_id: Note ID
        note_data: Fields to update
        current_user: Authenticated user
        session: Database session

    Returns:
        Updated note

    Raises:
        HTTPException: If note not found, access denied, or validation fails
    """
    service = NotesService(session)
    note = service.get_by_id(note_id)

    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")

    # Check ownership (FR-013)
    if note.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    # Validate content size if provided (FR-012)
    if note_data.content is not None:
        is_valid, error = validate_note_size(note_data.content)
        if not is_valid:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=error)

    updated = service.update(
        note,
        title=note_data.title,
        content=note_data.content,
    )

    logger.info(f"Note updated: {note_id} by user {current_user.id}")
    return updated


@router.delete("/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_note(
    note_id: int,
    current_user: CurrentUser,
    session: SessionDep,
) -> None:
    """Delete a note.

    Args:
        note_id: Note ID
        current_user: Authenticated user
        session: Database session

    Raises:
        HTTPException: If note not found or access denied
    """
    service = NotesService(session)
    note = service.get_by_id(note_id)

    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")

    # Check ownership - return 404 to avoid revealing note exists (FR-013)
    if note.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")

    service.delete(note)
    logger.info(f"Note deleted: {note_id} by user {current_user.id}")
