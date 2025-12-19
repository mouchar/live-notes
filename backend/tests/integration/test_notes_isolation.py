"""Integration tests for notes isolation (T067).

Tests that users can only see and access their own notes, not other users' notes.
"""

import pytest
from fastapi import status
from httpx import AsyncClient

from src.models import AuthProvider


@pytest.fixture
async def user1_token(async_client: AsyncClient):
    """Create user 1 and return auth token."""
    response = await async_client.post(
        "/auth/register",
        json={
            "email": "user1@example.com",
            "display_name": "User One",
            "password": "password123",
        },
    )
    assert response.status_code == status.HTTP_201_CREATED
    return response.cookies.get("token")


@pytest.fixture
async def user2_token(async_client: AsyncClient):
    """Create user 2 and return auth token."""
    response = await async_client.post(
        "/auth/register",
        json={
            "email": "user2@example.com",
            "display_name": "User Two",
            "password": "password456",
        },
    )
    assert response.status_code == status.HTTP_201_CREATED
    return response.cookies.get("token")


@pytest.fixture
async def user1_note(async_client: AsyncClient, user1_token: str):
    """Create a note for user 1."""
    response = await async_client.post(
        "/notes",
        json={"title": "User 1 Note", "content": "Secret content from user 1"},
        cookies={"token": user1_token},
    )
    assert response.status_code == status.HTTP_201_CREATED
    return response.json()


@pytest.fixture
async def user2_note(async_client: AsyncClient, user2_token: str):
    """Create a note for user 2."""
    response = await async_client.post(
        "/notes",
        json={"title": "User 2 Note", "content": "Secret content from user 2"},
        cookies={"token": user2_token},
    )
    assert response.status_code == status.HTTP_201_CREATED
    return response.json()


class TestNotesIsolation:
    """Test that notes are isolated between users."""

    async def test_user_can_only_list_own_notes(
        self,
        async_client: AsyncClient,
        user1_token: str,
        user2_token: str,
        user1_note: dict,
        user2_note: dict,
    ):
        """User 1 should only see their own notes in list."""
        response = await async_client.get(
            "/notes",
            cookies={"token": user1_token},
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()

        # User 1 should only see their note
        note_ids = [note["id"] for note in data["items"]]
        assert user1_note["id"] in note_ids
        assert user2_note["id"] not in note_ids

    async def test_user_cannot_get_other_users_note(
        self,
        async_client: AsyncClient,
        user1_token: str,
        user2_note: dict,
    ):
        """User 1 should not be able to access user 2's note."""
        response = await async_client.get(
            f"/notes/{user2_note['id']}",
            cookies={"token": user1_token},
        )
        # Should return 403 Forbidden (note exists but not owned by user)
        # or 404 Not Found (depends on implementation - hiding existence is more secure)
        assert response.status_code in [status.HTTP_403_FORBIDDEN, status.HTTP_404_NOT_FOUND]

    async def test_user_cannot_update_other_users_note(
        self,
        async_client: AsyncClient,
        user1_token: str,
        user2_note: dict,
    ):
        """User 1 should not be able to update user 2's note."""
        response = await async_client.patch(
            f"/notes/{user2_note['id']}",
            json={"title": "Hacked Title"},
            cookies={"token": user1_token},
        )
        assert response.status_code in [status.HTTP_403_FORBIDDEN, status.HTTP_404_NOT_FOUND]

    async def test_user_cannot_delete_other_users_note(
        self,
        async_client: AsyncClient,
        user1_token: str,
        user2_note: dict,
    ):
        """User 1 should not be able to delete user 2's note."""
        response = await async_client.delete(
            f"/notes/{user2_note['id']}",
            cookies={"token": user1_token},
        )
        assert response.status_code in [status.HTTP_403_FORBIDDEN, status.HTTP_404_NOT_FOUND]

    async def test_user_can_access_own_note(
        self,
        async_client: AsyncClient,
        user1_token: str,
        user1_note: dict,
    ):
        """User 1 should be able to access their own note."""
        response = await async_client.get(
            f"/notes/{user1_note['id']}",
            cookies={"token": user1_token},
        )
        assert response.status_code == status.HTTP_200_OK
        assert response.json()["title"] == "User 1 Note"

    async def test_user_can_update_own_note(
        self,
        async_client: AsyncClient,
        user1_token: str,
        user1_note: dict,
    ):
        """User 1 should be able to update their own note."""
        response = await async_client.patch(
            f"/notes/{user1_note['id']}",
            json={"title": "Updated Title"},
            cookies={"token": user1_token},
        )
        assert response.status_code == status.HTTP_200_OK
        assert response.json()["title"] == "Updated Title"

    async def test_user_can_delete_own_note(
        self,
        async_client: AsyncClient,
        user1_token: str,
        user1_note: dict,
    ):
        """User 1 should be able to delete their own note."""
        response = await async_client.delete(
            f"/notes/{user1_note['id']}",
            cookies={"token": user1_token},
        )
        assert response.status_code == status.HTTP_204_NO_CONTENT

        # Verify note is actually deleted
        response = await async_client.get(
            f"/notes/{user1_note['id']}",
            cookies={"token": user1_token},
        )
        assert response.status_code == status.HTTP_404_NOT_FOUND

    async def test_deleting_user_deletes_only_their_notes(
        self,
        async_client: AsyncClient,
        user1_token: str,
        user2_token: str,
        user1_note: dict,
        user2_note: dict,
    ):
        """Deleting user 1's account should not affect user 2's notes."""
        # Delete user 1's account
        response = await async_client.delete(
            "/users/me",
            json={"confirmation": "DELETE"},
            cookies={"token": user1_token},
        )
        assert response.status_code == status.HTTP_204_NO_CONTENT

        # User 2's note should still exist
        response = await async_client.get(
            f"/notes/{user2_note['id']}",
            cookies={"token": user2_token},
        )
        assert response.status_code == status.HTTP_200_OK
        assert response.json()["title"] == "User 2 Note"
