"""ARES-X IDPS — Interactive Report Generation & Notification API Routes"""
import json
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Response, Body
from fastapi.responses import HTMLResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.security.jwt_handler import get_current_user, get_optional_user
from app.models.user import User
from app.models.incident import Incident
from app.models.alert import Alert
from app.services.report_service import ReportService
from app.services.email_service import EmailNotificationService

router = APIRouter(prefix="/reports", tags=["Reports & Notifications"])


@router.get("/incident/{incident_id}/html", response_class=HTMLResponse)
def get_incident_html_report(
    incident_id: str,
    download: bool = False,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Generate and return a standalone interactive HTML forensic report for an incident."""
    try:
        html = ReportService.generate_incident_report_html(db, incident_id)
        headers = {}
        if download:
            headers["Content-Disposition"] = f'attachment; filename="ARES-X_Incident_{incident_id[:8]}_Report.html"'
        return Response(content=html, media_type="text/html", headers=headers)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Report generation error: {str(e)}")


@router.get("/incident/{incident_id}/json")
def get_incident_json_report(
    incident_id: str,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Get structured JSON export of incident forensic data."""
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    src_ips = []
    if incident.source_ips:
        try:
            src_ips = json.loads(incident.source_ips)
        except Exception:
            src_ips = [incident.source_ips]
    primary_src = src_ips[0] if src_ips else "Multiple"

    alerts = db.query(Alert).filter(Alert.incident_id == incident_id).all()
    if not alerts and primary_src != "Multiple":
        alerts = db.query(Alert).filter(Alert.source_ip == primary_src).limit(20).all()

    return {
        "incident": {
            "id": incident.id,
            "title": incident.title,
            "description": incident.description,
            "severity": incident.severity,
            "risk_score": incident.risk_score,
            "status": incident.status,
            "source_ips": src_ips,
            "created_at": incident.created_at.isoformat() if incident.created_at else None,
        },
        "alerts_count": len(alerts),
        "alerts": [
            {
                "id": a.id,
                "title": a.title,
                "severity": a.severity,
                "risk_score": a.risk_score,
                "source_ip": a.source_ip,
                "mitre_technique_id": a.mitre_technique_id,
                "created_at": a.created_at.isoformat() if a.created_at else None,
            }
            for a in alerts
        ],
    }


@router.get("/executive-summary/html", response_class=HTMLResponse)
def get_executive_summary_report(
    download: bool = False,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Generate and return SOC executive threat landscape report."""
    html = ReportService.generate_soc_executive_summary_html(db)
    headers = {}
    if download:
        headers["Content-Disposition"] = 'attachment; filename="ARES-X_SOC_Executive_Summary.html"'
    return Response(content=html, media_type="text/html", headers=headers)


@router.post("/executive-summary/send-email")
def email_executive_summary_report(
    payload: dict = Body(default={}),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Dispatch the full SOC executive summary report via email."""
    recipient = payload.get("recipient") or (current_user.email if current_user else None) or "prateekpawar0226@gmail.com"
    html = ReportService.generate_soc_executive_summary_html(db)

    result = EmailNotificationService.send_custom_html_email(
        subject="📊 ARES-X SOC Executive Threat Landscape Report",
        html_body=html,
        recipient_override=recipient,
    )

    return {
        "status": "success",
        "message": f"Executive summary email dispatched to {recipient}",
        "delivery_status": result["status"],
        "notification_id": result["id"],
    }


@router.post("/incident/{incident_id}/send-email")
def email_incident_report(
    incident_id: str,
    payload: dict = Body(default={}),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Dispatch a full forensic email report for an incident directly to the analyst."""
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    recipient = payload.get("recipient") or current_user.email or "prateekpawar0226@gmail.com"

    src_ips = []
    if incident.source_ips:
        try:
            src_ips = json.loads(incident.source_ips)
        except Exception:
            src_ips = [incident.source_ips]
    primary_src = src_ips[0] if src_ips else "Multiple"

    result = EmailNotificationService.send_alert_email(
        title=incident.title,
        severity=incident.severity,
        risk_score=incident.risk_score,
        source_ip=primary_src,
        destination_ip="Core SOC Network",
        detection_type="CORRELATED_INCIDENT",
        mitre_technique="T1046 / T1110",
        description=incident.description or "Multi-alert correlated incident requiring analyst triage.",
        recipient_override=recipient,
    )

    return {
        "status": "success",
        "message": f"Incident report email dispatched to {recipient}",
        "delivery_status": result["status"],
        "notification_id": result["id"],
    }


@router.post("/test-notification")
def send_test_notification(
    payload: dict = Body(default={}),
    current_user: Optional[User] = Depends(get_optional_user),
):
    """Trigger an immediate live test threat report email to verify configuration."""
    recipient = payload.get("recipient") or (current_user.email if current_user else None) or "prateekpawar0226@gmail.com"

    result = EmailNotificationService.send_alert_email(
        title="TEST CYBER THREAT NOTIFICATION • ARES-X IDPS",
        severity="CRITICAL",
        risk_score=94.5,
        source_ip="198.51.100.245",
        destination_ip="10.0.1.50",
        detection_type="TEST_THREAT_SIMULATION",
        mitre_technique="T1190",
        mitre_tactic="Initial Access",
        description="This is a test forensic email notification report dispatched from the ARES-X IDPS notification engine.",
        recipient_override=recipient,
    )

    return {
        "status": "success",
        "message": f"Test threat report email dispatched to {recipient}",
        "delivery_status": result["status"],
        "notification": result,
    }


@router.get("/notifications")
def get_notification_outbox(
    current_user: Optional[User] = Depends(get_optional_user),
):
    """Get list of recent email notifications sent by the platform."""
    return EmailNotificationService.get_recent_notifications()
