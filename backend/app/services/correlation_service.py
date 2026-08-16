"""ARES-X IDPS - Correlation Service"""
import uuid
import json
from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.models.alert import Alert
from app.models.incident import Incident


class CorrelationService:
    """Correlates related alerts into incidents."""

    @staticmethod
    def correlate_alerts(db: Session, new_alert: Alert) -> Incident | None:
        """Try to correlate a new alert with existing alerts or incidents."""
        # Strategy 1: Check if there's an existing incident with same source IP
        if new_alert.source_ip:
            recent_alerts = db.query(Alert).filter(
                Alert.source_ip == new_alert.source_ip,
                Alert.id != new_alert.id,
                Alert.created_at >= datetime.now(timezone.utc) - timedelta(hours=1),
                Alert.status.in_(["NEW", "ACKNOWLEDGED", "INVESTIGATING"]),
            ).order_by(desc(Alert.created_at)).limit(10).all()

            if len(recent_alerts) >= 1:
                # Check for existing incident


                for a in recent_alerts:
                    if a.incident_id:
                        incident = db.query(Incident).filter(Incident.id == a.incident_id).first()
                        if incident and incident.status not in ["RESOLVED", "FALSE_POSITIVE"]:
                            # Add to existing incident
                            new_alert.incident_id = incident.id
                            alert_count = int(incident.alert_count or "0") + 1
                            incident.alert_count = str(alert_count)
                            incident.updated_at = datetime.now(timezone.utc)

                            # Update risk score to max
                            if new_alert.risk_score > incident.risk_score:
                                incident.risk_score = new_alert.risk_score
                                incident.severity = new_alert.severity

                            # Update MITRE techniques
                            if new_alert.mitre_technique_id:
                                techniques = json.loads(incident.mitre_techniques or "[]")
                                if new_alert.mitre_technique_id not in techniques:
                                    techniques.append(new_alert.mitre_technique_id)
                                    incident.mitre_techniques = json.dumps(techniques)

                            # Update source IPs
                            src_ips = json.loads(incident.source_ips or "[]")
                            if new_alert.source_ip and new_alert.source_ip not in src_ips:
                                src_ips.append(new_alert.source_ip)
                                incident.source_ips = json.dumps(src_ips)

                            # Add timeline entry
                            timeline = json.loads(incident.timeline or "[]")
                            timeline.append({
                                "time": datetime.now(timezone.utc).isoformat(),
                                "event": f"Alert correlated: {new_alert.title}",
                                "alert_id": new_alert.id,
                            })
                            incident.timeline = json.dumps(timeline)

                            db.commit()
                            return incident

                # Create new incident from correlated alerts
                all_alerts = [new_alert] + recent_alerts
                incident = CorrelationService._create_incident_from_alerts(db, all_alerts)
                return incident

        return None

    @staticmethod
    def _create_incident_from_alerts(db: Session, alerts: list[Alert]) -> Incident:
        """Create a new incident from a set of correlated alerts."""
        # Determine highest severity
        severity_order = {"CRITICAL": 4, "HIGH": 3, "MEDIUM": 2, "LOW": 1, "INFO": 0}
        max_severity = max(alerts, key=lambda a: severity_order.get(a.severity, 0))

        # Collect unique IPs and techniques
        src_ips = list(set(a.source_ip for a in alerts if a.source_ip))
        dst_ips = list(set(a.destination_ip for a in alerts if a.destination_ip))
        techniques = list(set(a.mitre_technique_id for a in alerts if a.mitre_technique_id))

        # Max risk score
        risk = max(a.risk_score for a in alerts)

        # Build title
        detection_types = list(set(a.detection_type for a in alerts if a.detection_type))
        title = f"Correlated Incident: {', '.join(detection_types[:3])} from {src_ips[0] if src_ips else 'unknown'}"

        # Build timeline
        timeline = []
        for a in sorted(alerts, key=lambda x: x.created_at.replace(tzinfo=timezone.utc) if getattr(x, 'created_at', None) else datetime.min.replace(tzinfo=timezone.utc)):
            timeline.append({
                "time": a.created_at.isoformat() if getattr(a, 'created_at', None) else datetime.now(timezone.utc).isoformat(),
                "event": f"Alert: {a.title}",
                "alert_id": a.id,
                "severity": a.severity,
            })


        incident = Incident(
            id=str(uuid.uuid4()),
            title=title,
            description=f"Automated correlation of {len(alerts)} related alerts involving {', '.join(src_ips[:5])}",
            severity=max_severity.severity,
            risk_score=risk,
            status="NEW",
            alert_count=str(len(alerts)),
            source_ips=json.dumps(src_ips),
            destination_ips=json.dumps(dst_ips),
            mitre_techniques=json.dumps(techniques),
            timeline=json.dumps(timeline),
        )
        db.add(incident)

        # Link all alerts to the incident
        for alert in alerts:
            alert.incident_id = incident.id

        db.commit()
        db.refresh(incident)
        return incident
