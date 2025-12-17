"""Contract tests for POST /notes endpoint."""

import pytest
from fastapi.testclient import TestClient


class TestNotesCreate:
    """Tests for note creation endpoint."""

    def test_create_note_success(self, authenticated_client: TestClient):
        """Should create a new note with valid data."""
        response = authenticated_client.post(
            "/notes",
            json={
                "title": "My First Note",
                "content": "# Hello World\n\nThis is my first note.",
            },
        )
        assert response.status_code == 201
        data = response.json()
        assert data["title"] == "My First Note"
        assert data["content"] == "# Hello World\n\nThis is my first note."
        assert "id" in data
        assert "user_id" in data
        assert "created_at" in data
        assert "updated_at" in data

    def test_create_note_empty_content(self, authenticated_client: TestClient):
        """Should create note with empty content."""
        response = authenticated_client.post(
            "/notes",
            json={"title": "Empty Note", "content": ""},
        )
        assert response.status_code == 201
        assert response.json()["content"] == ""

    def test_create_note_no_content(self, authenticated_client: TestClient):
        """Should create note with default empty content when not provided."""
        response = authenticated_client.post(
            "/notes",
            json={"title": "Title Only"},
        )
        assert response.status_code == 201
        assert response.json()["content"] == ""

    def test_create_note_missing_title(self, authenticated_client: TestClient):
        """Should reject note without title."""
        response = authenticated_client.post(
            "/notes",
            json={"content": "Content without title"},
        )
        assert response.status_code == 422

    def test_create_note_empty_title(self, authenticated_client: TestClient):
        """Should reject note with empty title."""
        response = authenticated_client.post(
            "/notes",
            json={"title": "", "content": "Some content"},
        )
        # Pydantic validation returns 422
        assert response.status_code in [400, 422]

    def test_create_note_content_too_large(self, authenticated_client: TestClient):
        """Should reject note exceeding 2 MiB size limit (FR-012)."""
        large_content = "x" * (2 * 1024 * 1024 + 1)  # Just over 2 MiB
        response = authenticated_client.post(
            "/notes",
            json={"title": "Large Note", "content": large_content},
        )
        # Pydantic's max_length constraint returns 422
        assert response.status_code in [400, 422]

    def test_create_note_unauthenticated(self, client: TestClient):
        """Should reject note creation when not authenticated."""
        response = client.post(
            "/notes",
            json={"title": "Test", "content": "Test"},
        )
        assert response.status_code == 401
