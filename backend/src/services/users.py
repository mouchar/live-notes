"""User service for user management operations."""

from sqlmodel import Session, select

from src.models import AuthProvider, User
from src.services.auth import hash_password, validate_email, validate_password_strength


class UserService:
    """Service for user CRUD operations."""

    def __init__(self, session: Session):
        """Initialize user service with database session."""
        self.session = session

    def get_by_id(self, user_id: int) -> User | None:
        """Get user by ID.

        Args:
            user_id: User ID to look up

        Returns:
            User if found, None otherwise
        """
        return self.session.get(User, user_id)

    def get_by_email(self, email: str) -> User | None:
        """Get user by email address.

        Args:
            email: Email address to look up

        Returns:
            User if found, None otherwise
        """
        return self.session.exec(select(User).where(User.email == email)).first()

    def get_by_provider(self, provider: AuthProvider, provider_id: str) -> User | None:
        """Get user by OAuth provider and provider ID.

        Args:
            provider: Authentication provider
            provider_id: Provider's user ID

        Returns:
            User if found, None otherwise
        """
        return self.session.exec(
            select(User).where(
                User.auth_provider == provider, User.provider_id == provider_id
            )
        ).first()

    def create_email_user(
        self, email: str, display_name: str, password: str
    ) -> tuple[User | None, str | None]:
        """Create a new user with email/password authentication.

        Args:
            email: User's email address
            display_name: User's display name
            password: Plain text password

        Returns:
            Tuple of (User, None) on success, (None, error_message) on failure
        """
        # Validate email format (FR-018)
        if not validate_email(email):
            return None, "Invalid email format"

        # Validate password strength (FR-019)
        if not validate_password_strength(password):
            return None, "Password must be at least 8 characters"

        # Check for duplicate email (FR-020)
        if self.get_by_email(email):
            return None, "Email already registered"

        # Create user
        user = User(
            email=email,
            display_name=display_name,
            auth_provider=AuthProvider.EMAIL,
            hashed_password=hash_password(password),
        )
        self.session.add(user)
        self.session.commit()
        self.session.refresh(user)
        return user, None

    def create_oauth_user(
        self,
        email: str,
        display_name: str,
        provider: AuthProvider,
        provider_id: str,
    ) -> tuple[User | None, str | None]:
        """Create a new user from OAuth authentication.

        Args:
            email: User's email from OAuth provider
            display_name: User's display name from OAuth provider
            provider: OAuth provider (github, google)
            provider_id: Provider's unique user ID

        Returns:
            Tuple of (User, None) on success, (None, error_message) on failure
        """
        # Check for duplicate email across auth methods (FR-020)
        existing = self.get_by_email(email)
        if existing:
            return None, "Email already registered with different auth method"

        # Create user
        user = User(
            email=email,
            display_name=display_name,
            auth_provider=provider,
            provider_id=provider_id,
        )
        self.session.add(user)
        self.session.commit()
        self.session.refresh(user)
        return user, None

    def delete_user(self, user: User) -> None:
        """Delete a user and all their data (cascade delete notes).

        Args:
            user: User to delete
        """
        self.session.delete(user)
        self.session.commit()
