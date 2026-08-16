"""ARES-X IDPS - Events API Routes"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.security.jwt_handler import get_current_user
from app.models.user import User
from app.schemas import EventResponse
from app.services.event_service import EventService
from datetime import datetime
from typing import Optional

router = APIRouter(prefix="/events", tags=["Events"])


@router.get("")
def list_events(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    severity: Optional[str] = None,
    source_ip: Optional[str] = None,
    destination_ip: Optional[str] = None,
    event_type: Optional[str] = None,
    source: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List events with pagination and filtering."""
    result = EventService.get_events(
        db, page=page, page_size=page_size,
        severity=severity, source_ip=source_ip,
        destination_ip=destination_ip, event_type=event_type,
        source=source,
    )

    result["items"] = [EventResponse.model_validate(e) for e in result["items"]]
    return result


@router.get("/{event_id}")
def get_event(
    event_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a single event by ID."""
    event = EventService.get_event_by_id(db, event_id)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return EventResponse.model_validate(event)
