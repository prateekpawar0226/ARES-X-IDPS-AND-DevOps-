"""ARES-X IDPS - Incidents API Routes"""
import uuid
import json
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.database import get_db
from app.security.jwt_handler import get_current_user
from app.models.user import User
from app.models.incident import Incident
from app.models.alert import Alert
from app.schemas import IncidentResponse, IncidentCreate, IncidentUpdate
from datetime import datetime, timezone
from typing import Optional

router = APIRouter(prefix="/incidents", tags=["Incidents"])


@router.get("")
def list_incidents(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    status: Optional[str] = None,
    severity: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List incidents with pagination and filtering."""
    query = db.query(Incident)

    if status:
        query = query.filter(Incident.status == status)
    if severity:
        query = query.filter(Incident.severity == severity)

    total = query.count()
    items = query.order_by(desc(Incident.created_at)).offset(
        (page - 1) * page_size
    ).limit(page_size).all()

    return {
        "items": [IncidentResponse.model_validate(i) for i in items],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (total + page_size - 1) // page_size),
    }


@router.get("/{incident_id}")
def get_incident(
    incident_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a single incident with related alerts."""
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    # Get related alerts
    alerts = db.query(Alert).filter(Alert.incident_id == incident_id).all()

    return {
        **IncidentResponse.model_validate(incident).model_dump(),
        "alerts": [
            {
                "id": a.id,
                "title": a.title,
                "severity": a.severity,
                "risk_score": a.risk_score,
                "detection_type": a.detection_type,
                "source_ip": a.source_ip,
                "created_at": a.created_at.isoformat() if a.created_at else None,
            }
            for a in alerts
        ],
    }


@router.post("")
def create_incident(
    data: IncidentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new incident."""
    incident = Incident(
        id=str(uuid.uuid4()),
        title=data.title,
        description=data.description,
        severity=data.severity,
        status="NEW",
        assigned_to=current_user.username,
        timeline=json.dumps([{
            "time": datetime.now(timezone.utc).isoformat(),
            "event": f"Incident created by {current_user.username}",
        }]),
    )
    db.add(incident)

    # Link alerts
    if data.alert_ids:
        for aid in data.alert_ids:
            alert = db.query(Alert).filter(Alert.id == aid).first()
            if alert:
                alert.incident_id = incident.id
        incident.alert_count = str(len(data.alert_ids))

    db.commit()
    db.refresh(incident)
    return IncidentResponse.model_validate(incident)


@router.patch("/{incident_id}")
def update_incident(
    incident_id: str,
    update: IncidentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update incident status."""
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    timeline = json.loads(incident.timeline or "[]")

    if update.status:
        incident.status = update.status
        timeline.append({
            "time": datetime.now(timezone.utc).isoformat(),
            "event": f"Status changed to {update.status} by {current_user.username}",
        })
        if update.status == "RESOLVED":
            incident.resolved_at = datetime.now(timezone.utc)
    if update.assigned_to:
        incident.assigned_to = update.assigned_to
        timeline.append({
            "time": datetime.now(timezone.utc).isoformat(),
            "event": f"Assigned to {update.assigned_to}",
        })
    if update.description:
        incident.description = update.description
    if update.severity:
        incident.severity = update.severity

    incident.timeline = json.dumps(timeline)
    incident.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(incident)
    return IncidentResponse.model_validate(incident)
