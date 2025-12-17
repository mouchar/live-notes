"""Pytest fixtures for backend tests."""

from collections.abc import Generator
from datetime import datetime, timezone

import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool

from src.config import Settings, get_settings
from src.db import get_session
from src.main import app
from src.models import AuthProvider, User


@pytest.fixture(autouse=True)
def clear_settings_cache():
    """Clear settings cache before each test."""
    get_settings.cache_clear()
    yield
    get_settings.cache_clear()


@pytest.fixture(name="settings")
def settings_fixture() -> Settings:
    """Test settings with in-memory database."""
    return Settings(
        secret_key="test-secret-key-at-least-32-characters",
        database_url="sqlite://",
        github_client_id="test-github-id",
        github_client_secret="test-github-secret",
        google_client_id="test-google-id",
        google_client_secret="test-google-secret",
    )


@pytest.fixture(name="engine")
def engine_fixture():
    """Create in-memory SQLite engine for tests."""
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    SQLModel.metadata.create_all(engine)
    return engine


@pytest.fixture(name="session")
def session_fixture(engine) -> Generator[Session, None, None]:
    """Create database session for tests."""
    with Session(engine) as session:
        yield session


@pytest.fixture(name="client")
def client_fixture(session: Session, settings: Settings) -> Generator[TestClient, None, None]:
    """Create test client with overridden dependencies."""

    def get_session_override():
        # Must yield to match the original generator signature
        yield session

    def get_settings_override():
        return settings

    app.dependency_overrides[get_session] = get_session_override
    app.dependency_overrides[get_settings] = get_settings_override

    with TestClient(app) as client:
        yield client

    app.dependency_overrides.clear()


@pytest.fixture(name="test_user")
def test_user_fixture(session: Session) -> User:
    """Create a test user."""
    from src.services.auth import hash_password

    user = User(
        email="test@example.com",
        display_name="Test User",
        auth_provider=AuthProvider.EMAIL,
        hashed_password=hash_password("testpassword123"),
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc),
    )
    session.add(user)
    session.commit()
    session.refresh(user)
    return user


@pytest.fixture(name="auth_token")
def auth_token_fixture(test_user: User, settings: Settings) -> str:
    """Create JWT token for test user using test settings."""
    from jose import jwt
    from datetime import timedelta

    expire = datetime.now(timezone.utc) + timedelta(days=settings.jwt_expire_days)
    to_encode = {"sub": str(test_user.id), "exp": expire}  # sub must be string
    return jwt.encode(to_encode, settings.secret_key, algorithm=settings.jwt_algorithm)


@pytest.fixture(name="authenticated_client")
def authenticated_client_fixture(
    client: TestClient, test_user: User, auth_token: str
) -> Generator[TestClient, None, None]:
    """Create test client with authentication cookie."""
    client.cookies.set("token", auth_token)
    yield client
