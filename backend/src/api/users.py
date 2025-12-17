"""User management endpoints."""

import logging

from fastapi import APIRouter, Response, status

from src.api.deps import CurrentUser, SessionDep
from src.models import Note

logger = logging.getLogger(__name__)

router = APIRouter()


@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
async def delete_current_user(
    current_user: CurrentUser,
    session: SessionDep,
    response: Response,
) -> None:
    """Delete the current user's account and all associated data.

    This permanently deletes:
    - All user's notes
    - User account

    Args:
        current_user: Authenticated user
        session: Database session
        response: HTTP response to clear auth cookie

    Returns:
        204 No Content on success
    """
    # Delete all user's notes first (cascade)
    from sqlmodel import select

    notes = session.exec(select(Note).where(Note.user_id == current_user.id)).all()
    for note in notes:
        session.delete(note)

    # Delete user account
    session.delete(current_user)
    session.commit()

    # Clear the auth cookie
    response.delete_cookie(
        key="token",
        httponly=True,
        samesite="lax",
    )

    logger.info(f"User account deleted: {current_user.id}")
