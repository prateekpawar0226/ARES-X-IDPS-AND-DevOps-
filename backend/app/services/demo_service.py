"""ARES-X IDPS - Safe Demo Mode Service"""
import uuid
import json
import random
import asyncio
from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session
from app.models.event import Event
from app.services.detection_service import DetectionService
from app.services.correlation_service import CorrelationService


# Demo IP pools
INTERNAL_IPS = [
    "10.0.1.15", "10.0.1.22", "10.0.1.45", "10.0.1.100", "10.0.1.201",
    "10.0.2.10", "10.0.2.30", "10.0.2.55", "10.0.2.88", "10.0.3.12",
    "192.168.1.10", "192.168.1.25", "192.168.1.50", "192.168.1.100",
]

EXTERNAL_IPS = [
    "203.0.113.50", "198.51.100.23", "192.0.2.100", "198.51.100.77",
    "203.0.113.200", "192.0.2.45", "198.51.100.150", "203.0.113.88",
    "45.33.32.156", "104.16.132.229", "151.101.1.140", "93.184.216.34",
]

SUSPICIOUS_IPS = [
    "185.220.101.42", "23.129.64.210", "171.25.193.77", "62.102.148.69",
    "5.2.69.50", "46.166.139.111", "178.175.131.194", "89.234.157.254",
]

PROTOCOLS = ["TCP", "UDP", "ICMP", "HTTP", "HTTPS", "DNS", "SSH", "FTP", "SMTP", "TLS"]

# Demo event scenarios
SCENARIOS = [
    {
        "event_type": "PORT_SCAN",
        "severity": "HIGH",
        "protocol": "TCP",
        "description": "Port scanning activity",
        "port_range": (1, 65535),
        "weight": 15,
    },
    {
        "event_type": "AUTH_FAILURE",
        "severity": "MEDIUM",
        "protocol": "SSH",
        "description": "Failed authentication attempt",
        "port_range": (22, 22),
        "weight": 20,
    },
    {
        "event_type": "SUSPICIOUS_DNS",
        "severity": "MEDIUM",
        "protocol": "DNS",
        "description": "Suspicious DNS query pattern",
        "port_range": (53, 53),
        "weight": 12,
    },
    {
        "event_type": "CONNECTION_BURST",
        "severity": "HIGH",
        "protocol": "TCP",
        "description": "Connection burst detected",
        "port_range": (80, 443),
        "weight": 10,
    },
    {
        "event_type": "DATA_EXFILTRATION",
        "severity": "CRITICAL",
        "protocol": "HTTPS",
        "description": "Potential data exfiltration",
        "port_range": (443, 443),
        "weight": 5,
    },
    {
        "event_type": "LATERAL_MOVEMENT",
        "severity": "CRITICAL",
        "protocol": "SMB",
        "description": "Lateral movement detected",
        "port_range": (445, 445),
        "weight": 5,
    },
    {
        "event_type": "C2_BEACON",
        "severity": "CRITICAL",
        "protocol": "HTTPS",
        "description": "C2 beacon communication",
        "port_range": (443, 8443),
        "weight": 5,
    },
    {
        "event_type": "NORMAL_HTTP",
        "severity": "INFO",
        "protocol": "HTTP",
        "description": "Normal HTTP traffic",
        "port_range": (80, 80),
        "weight": 30,
    },
    {
        "event_type": "NORMAL_HTTPS",
        "severity": "INFO",
        "protocol": "HTTPS",
        "description": "Normal HTTPS traffic",
        "port_range": (443, 443),
        "weight": 30,
    },
    {
        "event_type": "NORMAL_DNS",
        "severity": "INFO",
        "protocol": "DNS",
        "description": "Normal DNS query",
        "port_range": (53, 53),
        "weight": 25,
    },
    {
        "event_type": "PRIVILEGE_ESCALATION",
        "severity": "CRITICAL",
        "protocol": "TCP",
        "description": "Privilege escalation attempt",
        "port_range": (1, 1024),
        "weight": 3,
    },
    {
        "event_type": "UNUSUAL_DESTINATION",
        "severity": "MEDIUM",
        "protocol": "TCP",
        "description": "Connection to unusual destination",
        "port_range": (1, 65535),
        "weight": 8,
    },
]


class DemoService:
    """Generates synthetic security events for Safe Demo Mode."""

    @staticmethod
    def generate_event(db: Session) -> dict:
        """Generate a single synthetic security event and run detection."""
        # Weighted random selection
        weights = [s["weight"] for s in SCENARIOS]
        scenario = random.choices(SCENARIOS, weights=weights, k=1)[0]

        is_malicious = scenario["severity"] in ["HIGH", "CRITICAL", "MEDIUM"] and scenario["event_type"] not in ["NORMAL_HTTP", "NORMAL_HTTPS", "NORMAL_DNS"]

        # Pick IPs
        source_ip = random.choice(SUSPICIOUS_IPS if is_malicious and random.random() > 0.3 else EXTERNAL_IPS)
        dest_ip = random.choice(INTERNAL_IPS)

        # Sometimes reverse direction
        if random.random() > 0.7 and is_malicious:
            source_ip, dest_ip = random.choice(INTERNAL_IPS), random.choice(EXTERNAL_IPS)

        src_port = random.randint(1024, 65535)
        dst_port = random.randint(*scenario["port_range"])

        # Create event
        event = Event(
            id=str(uuid.uuid4()),
            event_time=datetime.now(timezone.utc),
            source="demo",
            event_type=scenario["event_type"],
            source_ip=source_ip,
            destination_ip=dest_ip,
            source_port=src_port,
            destination_port=dst_port,
            protocol=scenario["protocol"],
            payload_summary=scenario["description"],
            severity=scenario["severity"],
            bytes_sent=random.randint(64, 50000) if is_malicious else random.randint(64, 5000),
            bytes_received=random.randint(64, 50000) if is_malicious else random.randint(64, 5000),
            packets=random.randint(1, 500),
            duration=round(random.uniform(0.01, 30.0), 3),
            raw_data=json.dumps({
                "demo": True,
                "scenario": scenario["event_type"],
                "generated_at": datetime.now(timezone.utc).isoformat(),
            }),
        )
        db.add(event)
        db.commit()
        db.refresh(event)

        # Run detection pipeline
        alerts = DetectionService.run_detection(db, event)

        # Run correlation for each alert
        incident = None
        for alert in alerts:
            corr = CorrelationService.correlate_alerts(db, alert)
            if corr:
                incident = corr

        return {
            "event": event,
            "alerts": alerts,
            "incident": incident,
        }

    @staticmethod
    def generate_batch(db: Session, count: int = 10) -> dict:
        """Generate a batch of synthetic events."""
        results = {"events": 0, "alerts": 0, "incidents": 0}
        for _ in range(min(count, 100)):  # Cap at 100
            result = DemoService.generate_event(db)
            results["events"] += 1
            results["alerts"] += len(result["alerts"])
            if result["incident"]:
                results["incidents"] += 1
        return results

    @staticmethod
    def seed_initial_data(db: Session):
        """Seed initial demo data for dashboard population."""
        from app.models.detection_rule import DetectionRule

        # Create default detection rules
        rules = [
            DetectionRule(
                id=str(uuid.uuid4()), name="Port Scan Detection",
                description="Detects port scanning activity from a single source",
                source="behavioral", severity="HIGH", confidence=0.92,
                mitre_technique_id="T1046", detection_type="PORT_SCAN",
                threshold=20.0, time_window_seconds=60.0, enabled=True,
            ),
            DetectionRule(
                id=str(uuid.uuid4()), name="Brute Force Detection",
                description="Detects repeated authentication failures",
                source="behavioral", severity="HIGH", confidence=0.88,
                mitre_technique_id="T1110", detection_type="AUTH_FAILURE_BURST",
                threshold=5.0, time_window_seconds=300.0, enabled=True,
            ),
            DetectionRule(
                id=str(uuid.uuid4()), name="DNS Anomaly Detection",
                description="Detects unusual DNS request patterns",
                source="behavioral", severity="MEDIUM", confidence=0.80,
                mitre_technique_id="T1071.004", detection_type="SUSPICIOUS_DNS",
                threshold=100.0, time_window_seconds=60.0, enabled=True,
            ),
            DetectionRule(
                id=str(uuid.uuid4()), name="Connection Flood Detection",
                description="Detects abnormal connection volumes",
                source="behavioral", severity="HIGH", confidence=0.85,
                mitre_technique_id="T1498", detection_type="CONNECTION_BURST",
                threshold=50.0, time_window_seconds=10.0, enabled=True,
            ),
            DetectionRule(
                id=str(uuid.uuid4()), name="Data Exfiltration Detection",
                description="Detects large data transfers to external hosts",
                source="behavioral", severity="CRITICAL", confidence=0.82,
                mitre_technique_id="T1048", detection_type="DATA_EXFILTRATION",
                threshold=10000000.0, time_window_seconds=300.0, enabled=True,
            ),
            DetectionRule(
                id=str(uuid.uuid4()), name="Malware Signature",
                description="Detects known malware signatures in traffic",
                source="signature", severity="CRITICAL", confidence=0.95,
                detection_type="MALWARE_SIGNATURE", enabled=True,
            ),
            DetectionRule(
                id=str(uuid.uuid4()), name="Lateral Movement Detection",
                description="Detects lateral movement patterns within the network",
                source="behavioral", severity="CRITICAL", confidence=0.87,
                mitre_technique_id="T1021", detection_type="LATERAL_MOVEMENT",
                enabled=True,
            ),
            DetectionRule(
                id=str(uuid.uuid4()), name="C2 Beacon Detection",
                description="Detects command and control beacon communication patterns",
                source="behavioral", severity="CRITICAL", confidence=0.83,
                mitre_technique_id="T1573", detection_type="C2_BEACON",
                threshold=10.0, time_window_seconds=3600.0, enabled=True,
            ),
        ]

        for rule in rules:
            existing = db.query(DetectionRule).filter(DetectionRule.name == rule.name).first()
            if not existing:
                db.add(rule)

        db.commit()

        # Generate initial batch of events
        DemoService.generate_batch(db, count=30)
