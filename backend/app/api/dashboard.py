"""ARES-X IDPS - Dashboard API Routes"""
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from app.database import get_db
from app.security.jwt_handler import get_current_user
from app.models.user import User
from app.models.event import Event
from app.models.alert import Alert
from app.models.incident import Incident
from app.services.event_service import EventService

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary")
def get_dashboard_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get dashboard summary with KPIs."""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    # Alert counts
    total_alerts = db.query(Alert).count()
    critical = db.query(Alert).filter(Alert.severity == "CRITICAL").count()
    high = db.query(Alert).filter(Alert.severity == "HIGH").count()
    medium = db.query(Alert).filter(Alert.severity == "MEDIUM").count()
    low = db.query(Alert).filter(Alert.severity == "LOW").count()
    info = db.query(Alert).filter(Alert.severity == "INFO").count()
    alerts_today = db.query(Alert).filter(Alert.created_at >= today_start).count()

    # Event counts
    total_events = db.query(Event).count()
    events_today = db.query(Event).filter(Event.event_time >= today_start).count()

    # Incident counts
    active_incidents = db.query(Incident).filter(
        Incident.status.in_(["NEW", "INVESTIGATING", "CONTAINED"])
    ).count()
    resolved_incidents = db.query(Incident).filter(
        Incident.status == "RESOLVED"
    ).count()
    total_incidents = db.query(Incident).count()

    # Top source IPs
    top_ips = EventService.get_top_source_ips(db, limit=8)

    # Top detection types
    top_detections = db.query(
        Alert.detection_type, func.count(Alert.id).label("count")
    ).filter(
        Alert.detection_type.isnot(None)
    ).group_by(Alert.detection_type).order_by(
        desc("count")
    ).limit(8).all()

    # Severity distribution
    severity_dist = {
        "CRITICAL": critical,
        "HIGH": high,
        "MEDIUM": medium,
        "LOW": low,
        "INFO": info,
    }

    # New alerts (last hour)
    new_alerts = db.query(Alert).filter(
        Alert.created_at >= now - timedelta(hours=1),
        Alert.status == "NEW",
    ).count()

    return {
        "total_events": total_events,
        "total_alerts": total_alerts,
        "critical_alerts": critical,
        "high_alerts": high,
        "medium_alerts": medium,
        "low_alerts": low,
        "active_incidents": active_incidents,
        "resolved_incidents": resolved_incidents,
        "total_incidents": total_incidents,
        "events_today": events_today,
        "alerts_today": alerts_today,
        "new_alerts": new_alerts,
        "top_source_ips": top_ips,
        "top_detection_types": [
            {"type": r[0], "count": r[1]} for r in top_detections
        ],
        "severity_distribution": severity_dist,
        "system_status": "operational",
        "sensor_status": {
            "suricata": "standby",
            "zeek": "standby",
            "demo_mode": "active",
        },
    }


@router.get("/timeline")
def get_timeline(
    hours: int = 24,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get event/alert timeline."""
    event_timeline = EventService.get_events_timeline(db, hours=hours)

    # Also get alert timeline
    since = datetime.now(timezone.utc) - timedelta(hours=hours)
    alerts = db.query(Alert).filter(Alert.created_at >= since).all()

    for point in event_timeline:
        ts = datetime.fromisoformat(point["timestamp"])
        next_ts = ts + timedelta(hours=1)
        point["alerts"] = sum(
            1 for a in alerts
            if ts <= (a.created_at.replace(tzinfo=timezone.utc) if a.created_at.tzinfo is None else a.created_at) < next_ts
        )

    return event_timeline


@router.get("/top-threats")
def get_top_threats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get top threats from recent alerts."""
    recent = db.query(Alert).filter(
        Alert.severity.in_(["CRITICAL", "HIGH"]),
    ).order_by(desc(Alert.created_at)).limit(20).all()

    return [
        {
            "id": a.id,
            "title": a.title,
            "severity": a.severity,
            "risk_score": a.risk_score,
            "detection_type": a.detection_type,
            "source_ip": a.source_ip,
            "destination_ip": a.destination_ip,
            "mitre_technique_id": a.mitre_technique_id,
            "created_at": a.created_at.isoformat() if a.created_at else None,
        }
        for a in recent
    ]
