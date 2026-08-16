"""ARES-X IDPS — Automated Test Suite
Verifies all capabilities per 13-testing-strategy.md
"""
import pytest
import uuid
import json
from datetime import datetime, timezone
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base
from app.models.user import User, UserRole
from app.models.event import Event
from app.models.alert import Alert
from app.models.incident import Incident
from app.security.password import hash_password, verify_password
from app.security.jwt_handler import create_access_token, decode_token
from app.services.detection_service import DetectionService
from app.services.correlation_service import CorrelationService
from app.services.mitre_service import MitreService, MITRE_DATA
from app.services.anomaly_service import anomaly_engine


# In-memory test database fixture
@pytest.fixture
def test_db():
    engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
    Base.metadata.create_all(bind=engine)
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


def test_password_hashing():
    """Verify Argon2id password hashing and verification."""
    password = "SecureAdminPassword!2026"
    hashed = hash_password(password)
    assert hashed != password
    assert verify_password(password, hashed) is True
    assert verify_password("WrongPassword", hashed) is False


def test_jwt_token_lifecycle():
    """Verify JWT access token creation and decoding."""
    payload = {"sub": "user-123", "username": "admin", "role": "ADMIN"}
    token = create_access_token(payload)
    decoded = decode_token(token)
    assert decoded["sub"] == "user-123"
    assert decoded["username"] == "admin"
    assert decoded["role"] == "ADMIN"
    assert decoded["type"] == "access"


def test_signature_detection(test_db):
    """Verify signature-based malware detection."""
    event = Event(
        id=str(uuid.uuid4()),
        event_time=datetime.now(timezone.utc),
        source="suricata",
        event_type="MALWARE_SIGNATURE_TROJAN",
        source_ip="198.51.100.23",
        destination_ip="10.0.1.15",
        destination_port=443,
        protocol="HTTPS",
        severity="CRITICAL",
    )
    test_db.add(event)
    test_db.commit()

    alerts = DetectionService.run_detection(test_db, event)
    assert len(alerts) >= 1
    sig_alert = next(a for a in alerts if a.detection_method == "SIGNATURE")
    assert sig_alert.severity == "CRITICAL"
    assert sig_alert.confidence >= 0.90
    assert 0.0 <= sig_alert.risk_score <= 100.0


def test_behavioral_port_scan_detection(test_db):
    """Verify behavioral port scan heuristic detection."""
    event = Event(
        id=str(uuid.uuid4()),
        event_time=datetime.now(timezone.utc),
        source="demo",
        event_type="PORT_SCAN",
        source_ip="185.220.101.42",
        destination_ip="10.0.1.22",
        source_port=54321,
        destination_port=80,
        protocol="TCP",
        severity="HIGH",
    )
    test_db.add(event)
    test_db.commit()

    alerts = DetectionService.run_detection(test_db, event)
    assert any(a.detection_type == "PORT_SCAN" for a in alerts)
    beh_alert = next(a for a in alerts if a.detection_type == "PORT_SCAN")
    assert beh_alert.mitre_technique_id == "T1046"
    assert beh_alert.mitre_tactic == "Discovery"


def test_ml_anomaly_detection(test_db):
    """Verify Isolation Forest anomaly detection engine."""
    # Outlier event with extreme bytes and abnormal duration
    extreme_event = Event(
        id=str(uuid.uuid4()),
        event_time=datetime.now(timezone.utc),
        source="zeek",
        event_type="UNUSUAL_TRAFFIC",
        source_ip="45.33.32.156",
        destination_ip="10.0.2.88",
        bytes_sent=99999999,
        bytes_received=99999999,
        packets=50000,
        duration=7200.0,
        destination_port=4444,
        protocol="TCP",
        severity="HIGH",
    )
    test_db.add(extreme_event)
    test_db.commit()

    score, is_anomaly, explanation = anomaly_engine.evaluate_event(test_db, extreme_event)
    assert 0.0 <= score <= 1.0
    assert "Isolation" in explanation or "Anomaly" in explanation



def test_alert_correlation_into_incidents(test_db):
    """Verify that multiple related alerts from the same source IP correlate into a single incident."""
    src_ip = "171.25.193.77"

    alert1 = Alert(
        id=str(uuid.uuid4()),
        title="Port Scanning Activity",
        severity="HIGH",
        confidence=0.92,
        risk_score=69.0,
        detection_method="BEHAVIORAL",
        detection_type="PORT_SCAN",
        source_ip=src_ip,
        mitre_technique_id="T1046",
        status="NEW",
    )
    test_db.add(alert1)
    test_db.commit()

    alert2 = Alert(
        id=str(uuid.uuid4()),
        title="Authentication Failure Burst",
        severity="HIGH",
        confidence=0.88,
        risk_score=66.0,
        detection_method="BEHAVIORAL",
        detection_type="AUTH_FAILURE_BURST",
        source_ip=src_ip,
        mitre_technique_id="T1110",
        status="NEW",
    )
    test_db.add(alert2)
    test_db.commit()

    incident = CorrelationService.correlate_alerts(test_db, alert2)
    assert incident is not None
    assert int(incident.alert_count) >= 2
    assert src_ip in incident.source_ips
    assert incident.status == "NEW"


def test_mitre_seed_and_query(test_db):
    """Verify MITRE ATT&CK technique seeding and lookup."""
    MitreService.seed_mitre_data(test_db)
    techniques = MitreService.get_all_techniques(test_db)
    assert len(techniques) == len(MITRE_DATA)
    tech = MitreService.get_technique(test_db, "T1046")
    assert tech is not None
    assert tech.name == "Network Service Scanning"
    assert tech.tactic == "Discovery"


def test_risk_score_boundaries():
    """Verify risk scores always remain normalized between 0 and 100."""
    for severity in ["CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO"]:
        for confidence in [0.0, 0.25, 0.5, 0.75, 1.0]:
            score = DetectionService._calculate_risk(severity, confidence)
            assert 0.0 <= score <= 100.0


def test_suricata_adapter_ingestion(test_db):
    """Verify Suricata EVE JSON parsing and normalization."""
    from app.integrations.suricata_adapter import SuricataAdapter
    eve_record = {
        "timestamp": "2026-08-15T12:00:00.000000Z",
        "event_type": "alert",
        "src_ip": "198.51.100.45",
        "dest_ip": "10.0.1.50",
        "src_port": 41234,
        "dest_port": 80,
        "proto": "TCP",
        "alert": {
            "action": "allowed",
            "gid": 1,
            "signature_id": 2001219,
            "rev": 1,
            "signature": "ET SCAN Potential SSH Scan",
            "category": "Attempted Information Leak",
            "severity": 2
        }
    }
    event, alerts = SuricataAdapter.ingest_eve_event(test_db, eve_record)
    assert event.source == "suricata"
    assert event.source_ip == "198.51.100.45"
    assert event.destination_ip == "10.0.1.50"
    assert event.severity == "HIGH"
    assert "SSH Scan" in event.payload_summary


def test_zeek_adapter_ingestion(test_db):
    """Verify Zeek conn.log structured telemetry normalization."""
    from app.integrations.zeek_adapter import ZeekAdapter
    conn_record = {
        "ts": 1723723200.0,
        "uid": "CHhAvV3sG82KPR5",
        "id.orig_h": "10.0.1.20",
        "id.orig_p": 49152,
        "id.resp_h": "203.0.113.88",
        "id.resp_p": 443,
        "proto": "tcp",
        "conn_state": "SF",
        "orig_bytes": 1024,
        "resp_bytes": 4096,
        "duration": 1.25
    }
    event, alerts = ZeekAdapter.ingest_zeek_event(test_db, conn_record)
    assert event.source == "zeek"
    assert event.source_ip == "10.0.1.20"
    assert event.destination_ip == "203.0.113.88"
    assert event.bytes_sent == 1024
    assert event.bytes_received == 4096

