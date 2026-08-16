"""ARES-X IDPS - Authentication API Routes"""
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import LoginRequest, TokenResponse, UserResponse, UserCreate
from app.services.auth_service import AuthService
from app.security.jwt_handler import get_current_user, decode_token, create_access_token
from app.security.password import hash_password
from app.security.rbac import is_admin
from app.models.user import User, UserRole
from app.models.audit import AuditLog
from datetime import datetime, timezone
import uuid

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login")
def login(request: LoginRequest, req: Request, db: Session = Depends(get_db)):
    """Authenticate user and return JWT tokens."""
    result = AuthService.authenticate_user(db, request.username, request.password)
    if not result:
        # Log failed attempt
        audit = AuditLog(
            id=str(uuid.uuid4()),
            action="LOGIN_FAILED",
            target_type="auth",
            details=f"Failed login for username: {request.username}",
            ip_address=req.client.host if req.client else None,
            status="failure",
        )
        db.add(audit)
        db.commit()

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )

    # Log success
    user = result["user"]
    audit = AuditLog(
        id=str(uuid.uuid4()),
        actor_user_id=user.id,
        actor_username=user.username,
        action="LOGIN_SUCCESS",
        target_type="auth",
        ip_address=req.client.host if req.client else None,
        status="success",
    )
    db.add(audit)
    db.commit()

    return {
        "access_token": result["access_token"],
        "refresh_token": result["refresh_token"],
        "token_type": result["token_type"],
        "expires_in": result["expires_in"],
        "user": UserResponse.model_validate(user),
    }


@router.post("/refresh")
def refresh_token(refresh_token: str, db: Session = Depends(get_db)):
    """Refresh the access token."""
    payload = decode_token(refresh_token)
    if payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    user = db.query(User).filter(User.id == payload.get("sub")).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found or disabled")

    token_data = {
        "sub": user.id,
        "username": user.username,
        "role": user.role.value if isinstance(user.role, UserRole) else user.role,
    }
    new_token = create_access_token(token_data)
    return {"access_token": new_token, "token_type": "bearer"}


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    """Get current authenticated user."""
    return current_user


@router.post("/logout")
def logout(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Logout the current user."""
    audit = AuditLog(
        id=str(uuid.uuid4()),
        actor_user_id=current_user.id,
        actor_username=current_user.username,
        action="LOGOUT",
        target_type="auth",
        status="success",
    )
    db.add(audit)
    db.commit()
    return {"message": "Logged out successfully"}


@router.post("/users", response_model=UserResponse)
def create_user(
    user_data: UserCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new user (admin only)."""
    if not is_admin(current_user):
        raise HTTPException(status_code=403, detail="Admin access required")

    existing = db.query(User).filter(User.username == user_data.username).first()
    if existing:
        raise HTTPException(status_code=409, detail="Username already exists")

    user = User(
        id=str(uuid.uuid4()),
        username=user_data.username,
        password_hash=hash_password(user_data.password),
        role=UserRole(user_data.role) if user_data.role in [r.value for r in UserRole] else UserRole.ANALYST,
        email=user_data.email,
        full_name=user_data.full_name,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.get("/users", response_model=list[UserResponse])
def list_users(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """List all users (admin only)."""
    if not is_admin(current_user):
        raise HTTPException(status_code=403, detail="Admin access required")
    return db.query(User).all()
