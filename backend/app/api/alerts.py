"""ARES-X IDPS - Alerts API Routes"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.database import get_db
from app.security.jwt_handler import get_current_user
from app.models.user import User
from app.models.alert import Alert
from app.schemas import AlertResponse, AlertUpdate
from datetime import datetime, timezone
from typing import Optional

router = APIRouter(prefix="/alerts", tags=["Alerts"])


@router.get("")
def list_alerts(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    severity: Optional[str] = None,
    status: Optional[str] = None,
    detection_method: Optional[str] = None,
    source_ip: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List alerts with pagination and filtering."""
    query = db.query(Alert)

    if severity:
        query = query.filter(Alert.severity == severity)
    if status:
        query = query.filter(Alert.status == status)
    if detection_method:
        query = query.filter(Alert.detection_method == detection_method)
    if source_ip:
        query = query.filter(Alert.source_ip == source_ip)

    total = query.count()
    items = query.order_by(desc(Alert.created_at)).offset(
        (page - 1) * page_size
    ).limit(page_size).all()

    return {
        "items": [AlertResponse.model_validate(a) for a in items],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (total + page_size - 1) // page_size),
    }


@router.get("/{alert_id}")
def get_alert(
    alert_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a single alert by ID."""
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    return AlertResponse.model_validate(alert)


@router.patch("/{alert_id}")
def update_alert(
    alert_id: str,
    update: AlertUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update alert status."""
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    if update.status:
        alert.status = update.status
        if update.status == "RESOLVED":
            alert.resolved_at = datetime.now(timezone.utc)
    if update.acknowledged_by:
        alert.acknowledged_by = update.acknowledged_by
    if update.incident_id:
        alert.incident_id = update.incident_id

    alert.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(alert)
    return AlertResponse.model_validate(alert)
