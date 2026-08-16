"""ARES-X IDPS - Authentication Service"""
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.user import User, UserRole
from app.security.password import hash_password, verify_password
from app.security.jwt_handler import create_access_token, create_refresh_token
from app.config import settings


class AuthService:
    """Handles authentication logic."""

    @staticmethod
    def authenticate_user(db: Session, username: str, password: str) -> dict | None:
        """Authenticate user and return tokens."""
        user = db.query(User).filter(User.username == username).first()
        if not user:
            return None

        # Check lockout
        if user.locked_until:
            lock_time = user.locked_until
            if isinstance(lock_time, str):
                try:
                    lock_time = datetime.fromisoformat(lock_time)
                except (ValueError, TypeError):
                    lock_time = None
            if lock_time and datetime.now(timezone.utc) < lock_time.replace(tzinfo=timezone.utc) if lock_time.tzinfo is None else lock_time:
                return None

        if not verify_password(password, user.password_hash):
            # Increment failed attempts
            attempts = int(user.failed_attempts or "0") + 1
            user.failed_attempts = str(attempts)
            if attempts >= 5:
                from datetime import timedelta
                user.locked_until = datetime.now(timezone.utc) + timedelta(minutes=15)
            db.commit()
            return None

        # Reset failed attempts
        user.failed_attempts = "0"
        user.locked_until = None
        user.last_login = datetime.now(timezone.utc)
        db.commit()

        # Create tokens
        token_data = {"sub": user.id, "username": user.username, "role": user.role.value if isinstance(user.role, UserRole) else user.role}
        access_token = create_access_token(token_data)
        refresh_token = create_refresh_token(token_data)

        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            "user": user,
        }

    @staticmethod
    def create_default_admin(db: Session):
        """Create the default admin user if it doesn't exist."""
        existing = db.query(User).filter(User.username == settings.DEFAULT_ADMIN_USERNAME).first()
        if not existing:
            admin = User(
                username=settings.DEFAULT_ADMIN_USERNAME,
                password_hash=hash_password(settings.DEFAULT_ADMIN_PASSWORD),
                role=UserRole.ADMIN,
                is_active=True,
                full_name="System Administrator",
                email="admin@aresx.local",
            )
            db.add(admin)

            # Also create demo analyst and viewer
            analyst = User(
                username="analyst",
                password_hash=hash_password("Analyst@2024!"),
                role=UserRole.ANALYST,
                is_active=True,
                full_name="Security Analyst",
                email="analyst@aresx.local",
            )
            db.add(analyst)

            viewer = User(
                username="viewer",
                password_hash=hash_password("Viewer@2024!"),
                role=UserRole.VIEWER,
                is_active=True,
                full_name="Dashboard Viewer",
                email="viewer@aresx.local",
            )
            db.add(viewer)
            db.commit()
