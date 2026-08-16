"""ARES-X IDPS - Detection Service"""
import uuid
import json
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.alert import Alert
from app.models.event import Event


# ─── MITRE ATT&CK Mapping ───
MITRE_MAP = {
    "PORT_SCAN": {"technique_id": "T1046", "tactic": "Discovery", "name": "Network Service Scanning"},
    "AUTH_FAILURE_BURST": {"technique_id": "T1110", "tactic": "Credential Access", "name": "Brute Force"},
    "SUSPICIOUS_DNS": {"technique_id": "T1071.004", "tactic": "Command and Control", "name": "Application Layer Protocol: DNS"},
    "CONNECTION_BURST": {"technique_id": "T1498", "tactic": "Impact", "name": "Network Denial of Service"},
    "UNUSUAL_DESTINATION": {"technique_id": "T1071", "tactic": "Command and Control", "name": "Application Layer Protocol"},
    "DATA_EXFILTRATION": {"technique_id": "T1048", "tactic": "Exfiltration", "name": "Exfiltration Over Alternative Protocol"},
    "MALWARE_SIGNATURE": {"technique_id": "T1204", "tactic": "Execution", "name": "User Execution"},
    "LATERAL_MOVEMENT": {"technique_id": "T1021", "tactic": "Lateral Movement", "name": "Remote Services"},
    "PRIVILEGE_ESCALATION": {"technique_id": "T1068", "tactic": "Privilege Escalation", "name": "Exploitation for Privilege Escalation"},
    "C2_BEACON": {"technique_id": "T1573", "tactic": "Command and Control", "name": "Encrypted Channel"},
}


from app.services.anomaly_service import anomaly_engine


class DetectionService:
    """Orchestrates the detection pipeline."""

    @staticmethod
    def run_detection(db: Session, event: Event) -> list[Alert]:
        """Run all detection stages on an event."""
        alerts = []

        # Stage 1: Signature detection
        sig_alerts = DetectionService._signature_detection(db, event)
        alerts.extend(sig_alerts)

        # Stage 2: Behavioral detection
        beh_alerts = DetectionService._behavioral_detection(db, event)
        alerts.extend(beh_alerts)

        # Stage 3: ML Anomaly Detection (Isolation Forest)
        anomaly_alerts = DetectionService._anomaly_detection(db, event)
        alerts.extend(anomaly_alerts)

        # Automatic email notification for HIGH / CRITICAL alerts
        for alert in alerts:
            if alert.severity in ("CRITICAL", "HIGH"):
                try:
                    from app.services.email_service import EmailNotificationService
                    EmailNotificationService.send_alert_email(
                        title=alert.title,
                        severity=alert.severity,
                        risk_score=alert.risk_score,
                        source_ip=alert.source_ip or "Unknown",
                        destination_ip=alert.destination_ip or "Internal Network",
                        detection_type=alert.detection_type or "THREAT_DETECTION",
                        mitre_technique=alert.mitre_technique_id or "T1071",
                        description=alert.description or "Automated IDPS heuristic triggered on suspicious packet stream.",
                    )
                except Exception:
                    pass

        return alerts

    @staticmethod
    def _anomaly_detection(db: Session, event: Event) -> list[Alert]:
        """Run Isolation Forest ML anomaly detection."""
        alerts = []
        score, is_anomaly, explanation = anomaly_engine.evaluate_event(db, event)

        if is_anomaly and (event.severity in ["HIGH", "CRITICAL"] or score >= 0.85):
            alert = Alert(
                id=str(uuid.uuid4()),
                event_id=event.id,
                title="ML Anomaly Detected (Isolation Forest)",
                description=explanation,
                severity="HIGH" if score >= 0.85 else "MEDIUM",
                confidence=round(score, 2),
                risk_score=round(score * 100, 1),
                detection_method="ANOMALY",
                detection_type="ML_ANOMALY_OUTLIER",
                mitre_technique_id="T1071",
                mitre_tactic="Command and Control",
                source_ip=event.source_ip,
                destination_ip=event.destination_ip,
                source_port=event.source_port,
                destination_port=event.destination_port,
                protocol=event.protocol,
                evidence=json.dumps({"anomaly_score": score, "model": "IsolationForest"}),
                explanation=explanation,
                status="NEW",
                created_at=datetime.now(timezone.utc),
            )

            db.add(alert)
            alerts.append(alert)

        return alerts

    @staticmethod
    def _signature_detection(db: Session, event: Event) -> list[Alert]:
        """Check event against known attack signatures."""

        alerts = []
        event_type = (event.event_type or "").upper()

        # Signature patterns
        signatures = [
            {
                "pattern": "MALWARE",
                "detection_type": "MALWARE_SIGNATURE",
                "title": "Malware Signature Detected",
                "severity": "CRITICAL",
                "confidence": 0.95,
                "explanation": f"Known malware signature detected in {event.event_type} traffic from {event.source_ip} to {event.destination_ip}",
            },
            {
                "pattern": "EXPLOIT",
                "detection_type": "EXPLOIT_ATTEMPT",
                "title": "Exploit Attempt Detected",
                "severity": "CRITICAL",
                "confidence": 0.90,
                "explanation": f"Exploit attempt identified targeting {event.destination_ip}:{event.destination_port}",
            },
            {
                "pattern": "SQL_INJECTION",
                "detection_type": "SQL_INJECTION",
                "title": "SQL Injection Attempt",
                "severity": "HIGH",
                "confidence": 0.88,
                "explanation": f"SQL injection pattern detected in request from {event.source_ip}",
            },
            {
                "pattern": "XSS",
                "detection_type": "XSS_ATTEMPT",
                "title": "Cross-Site Scripting Attempt",
                "severity": "HIGH",
                "confidence": 0.85,
                "explanation": f"XSS pattern detected in request from {event.source_ip}",
            },
        ]

        for sig in signatures:
            if sig["pattern"] in event_type or sig["pattern"] in (event.payload_summary or "").upper():
                mitre = MITRE_MAP.get(sig["detection_type"], {})
                alert = Alert(
                    id=str(uuid.uuid4()),
                    event_id=event.id,
                    title=sig["title"],
                    description=sig["explanation"],
                    severity=sig["severity"],
                    confidence=sig["confidence"],
                    risk_score=DetectionService._calculate_risk(sig["severity"], sig["confidence"]),
                    detection_method="SIGNATURE",
                    detection_type=sig["detection_type"],
                    mitre_technique_id=mitre.get("technique_id"),
                    mitre_tactic=mitre.get("tactic"),
                    source_ip=event.source_ip,
                    destination_ip=event.destination_ip,
                    source_port=event.source_port,
                    destination_port=event.destination_port,
                    protocol=event.protocol,
                    evidence=json.dumps({"event_type": event.event_type, "payload": event.payload_summary}),
                    explanation=sig["explanation"],
                    status="NEW",
                    created_at=datetime.now(timezone.utc),
                )
                db.add(alert)

                alerts.append(alert)

        return alerts

    @staticmethod
    def _behavioral_detection(db: Session, event: Event) -> list[Alert]:
        """Detect behavioral anomalies based on event patterns."""
        alerts = []
        event_type = (event.event_type or "").upper()

        detections = {
            "PORT_SCAN": {
                "keywords": ["PORT_SCAN", "PORTSCAN", "SCAN"],
                "title": "Port Scanning Activity Detected",
                "severity": "HIGH",
                "confidence": 0.92,
                "explanation": f"Source {event.source_ip} contacted multiple destination ports, indicating reconnaissance activity",
            },
            "AUTH_FAILURE_BURST": {
                "keywords": ["AUTH_FAIL", "LOGIN_FAIL", "BRUTE_FORCE", "AUTH_FAILURE"],
                "title": "Authentication Failure Burst",
                "severity": "HIGH",
                "confidence": 0.88,
                "explanation": f"Multiple authentication failures detected from {event.source_ip}, possible brute force attack",
            },
            "CONNECTION_BURST": {
                "keywords": ["CONN_BURST", "FLOOD", "DDOS", "CONNECTION_BURST"],
                "title": "Connection Burst Detected",
                "severity": "HIGH",
                "confidence": 0.85,
                "explanation": f"Abnormal number of connections from {event.source_ip}, possible denial of service",
            },
            "SUSPICIOUS_DNS": {
                "keywords": ["DNS_ANOMALY", "SUSPICIOUS_DNS", "DNS_TUNNEL", "DNS_EXFIL"],
                "title": "Suspicious DNS Activity",
                "severity": "MEDIUM",
                "confidence": 0.80,
                "explanation": f"Unusual DNS request pattern from {event.source_ip}, possible DNS tunneling or data exfiltration",
            },
            "UNUSUAL_DESTINATION": {
                "keywords": ["UNUSUAL_DEST", "RARE_DEST", "UNUSUAL_DESTINATION", "C2_BEACON"],
                "title": "Unusual Destination Contact",
                "severity": "MEDIUM",
                "confidence": 0.75,
                "explanation": f"Host {event.source_ip} contacted unusual destination {event.destination_ip}",
            },
            "DATA_EXFILTRATION": {
                "keywords": ["EXFIL", "DATA_EXFIL", "LARGE_TRANSFER", "DATA_EXFILTRATION"],
                "title": "Possible Data Exfiltration",
                "severity": "CRITICAL",
                "confidence": 0.82,
                "explanation": f"Large data transfer detected from {event.source_ip} to {event.destination_ip}, possible exfiltration",
            },
            "LATERAL_MOVEMENT": {
                "keywords": ["LATERAL", "LATERAL_MOVEMENT", "PIVOT"],
                "title": "Lateral Movement Detected",
                "severity": "CRITICAL",
                "confidence": 0.87,
                "explanation": f"Lateral movement pattern detected from {event.source_ip} to {event.destination_ip}",
            },
            "PRIVILEGE_ESCALATION": {
                "keywords": ["PRIV_ESC", "PRIVILEGE_ESCALATION", "ESCALATION"],
                "title": "Privilege Escalation Attempt",
                "severity": "CRITICAL",
                "confidence": 0.90,
                "explanation": f"Privilege escalation attempt detected from {event.source_ip}",
            },
        }

        for det_type, det_info in detections.items():
            if any(kw in event_type for kw in det_info["keywords"]):
                mitre = MITRE_MAP.get(det_type, {})
                alert = Alert(
                    id=str(uuid.uuid4()),
                    event_id=event.id,
                    title=det_info["title"],
                    description=det_info["explanation"],
                    severity=det_info["severity"],
                    confidence=det_info["confidence"],
                    risk_score=DetectionService._calculate_risk(det_info["severity"], det_info["confidence"]),
                    detection_method="BEHAVIORAL",
                    detection_type=det_type,
                    mitre_technique_id=mitre.get("technique_id"),
                    mitre_tactic=mitre.get("tactic"),
                    source_ip=event.source_ip,
                    destination_ip=event.destination_ip,
                    source_port=event.source_port,
                    destination_port=event.destination_port,
                    protocol=event.protocol,
                    evidence=json.dumps({
                        "event_type": event.event_type,
                        "source": event.source_ip,
                        "destination": event.destination_ip,
                    }),
                    explanation=det_info["explanation"],
                    status="NEW",
                    created_at=datetime.now(timezone.utc),
                )
                db.add(alert)

                alerts.append(alert)

        db.commit()
        return alerts

    @staticmethod
    def _calculate_risk(severity: str, confidence: float) -> float:
        """Calculate normalized risk score (0-100)."""
        severity_weights = {
            "CRITICAL": 95,
            "HIGH": 75,
            "MEDIUM": 50,
            "LOW": 25,
            "INFO": 10,
        }
        base = severity_weights.get(severity, 50)
        return round(min(100, base * confidence), 1)
