"""ARES-X IDPS - Role-Based Access Control"""
from functools import wraps
from fastapi import HTTPException, status
from app.models.user import User, UserRole


def require_role(*roles: UserRole):
    """Dependency that checks if the current user has one of the required roles."""
    def role_checker(current_user: User):
        if current_user.role not in [r.value for r in roles]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Insufficient permissions. Required roles: {[r.value for r in roles]}",
            )
        return current_user
    return role_checker


def is_admin(user: User) -> bool:
    """Check if user is an admin."""
    return user.role == UserRole.ADMIN.value


def is_analyst_or_above(user: User) -> bool:
    """Check if user is analyst or admin."""
    return user.role in [UserRole.ADMIN.value, UserRole.ANALYST.value]
