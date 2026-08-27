"""ARES-X IDPS — Exhaustive API & Module Test Suite
Tests every single router, model, adapter, and business service.
"""
import pytest
import uuid
import json
from datetime import datetime, timezone
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Import Base and ALL models so SQLAlchemy knows all tables
from app.database import Base, get_db
import app.models.user
import app.models.event
import app.models.alert
import app.models.incident
import app.models.detection_rule
import app.models.mitre
import app.models.audit
import app.models.system_metric

from app.main import app
from app.models.user import User, UserRole
from app.security.password import hash_password
from app.services.mitre_service import MitreService
from app.services.demo_service import DemoService

from sqlalchemy.pool import StaticPool

# In-memory test DB for API tests with StaticPool
engine = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base.metadata.create_all(bind=engine)



def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

_ADMIN_HASH = hash_password("AdminPass123!")
_ANALYST_HASH = hash_password("AnalystPass123!")


@pytest.fixture(scope="module", autouse=True)
def setup_test_data():
    """Seed test users, MITRE, and initial rules in test DB."""
    db = TestingSessionLocal()
    # Create Admin
    admin = User(
        id="test-admin-id",
        username="testadmin",
        password_hash=_ADMIN_HASH,
        role=UserRole.ADMIN,
        is_active=True,
    )
    # Create Analyst
    analyst = User(
        id="test-analyst-id",
        username="testanalyst",
        password_hash=_ANALYST_HASH,
        role=UserRole.ANALYST,
        is_active=True,
    )
    db.add(admin)
    db.add(analyst)
    db.commit()

    MitreService.seed_mitre_data(db)
    DemoService.seed_initial_data(db)
    db.close()


def get_admin_token():
    res = client.post("/api/auth/login", json={"username": "testadmin", "password": "AdminPass123!"})
    return res.json()["access_token"]


def get_analyst_token():
    res = client.post("/api/auth/login", json={"username": "testanalyst", "password": "AnalystPass123!"})
    return res.json()["access_token"]


# ─── Auth Module Tests ───
def test_api_auth_login_success():
    res = client.post("/api/auth/login", json={"username": "testadmin", "password": "AdminPass123!"})
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert data["user"]["username"] == "testadmin"
    assert data["user"]["role"] == "ADMIN"


def test_api_auth_login_failure():
    res = client.post("/api/auth/login", json={"username": "testadmin", "password": "WrongPassword"})
    assert res.status_code == 401


def test_api_auth_me():
    token = get_admin_token()
    res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert res.json()["username"] == "testadmin"


# ─── Health & Sensors Module Tests ───
def test_api_health_public():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert "cpu_percent" in data
    assert "memory_percent" in data


def test_api_health_sensors():
    token = get_admin_token()
    res = client.get("/api/health/sensors", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    data = res.json()
    assert "sensors" in data
    assert len(data["sensors"]) >= 4


def test_api_health_metrics():
    token = get_admin_token()
    res = client.get("/api/health/metrics", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    data = res.json()
    assert "cpu" in data
    assert "memory" in data


# ─── Demo Generation & Dashboard Tests ───
def test_api_demo_generate():
    token = get_admin_token()
    res = client.post("/api/demo/generate?count=5", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    data = res.json()
    assert "events" in data
    assert data["events"] >= 1


def test_api_dashboard_summary():
    token = get_admin_token()
    res = client.get("/api/dashboard/summary", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    data = res.json()
    assert "total_events" in data
    assert "total_alerts" in data
    assert "severity_distribution" in data


def test_api_dashboard_timeline():
    token = get_admin_token()
    res = client.get("/api/dashboard/timeline?hours=24", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert isinstance(res.json(), list)


def test_api_dashboard_top_threats():
    token = get_admin_token()
    res = client.get("/api/dashboard/top-threats", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert isinstance(res.json(), list)


# ─── Events & Alerts Module Tests ───
def test_api_events_list():
    token = get_admin_token()
    res = client.get("/api/events?page=1&page_size=10", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    data = res.json()
    assert "items" in data
    assert "total" in data


def test_api_alerts_list():
    token = get_admin_token()
    res = client.get("/api/alerts?page=1&page_size=10", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    data = res.json()
    assert "items" in data
    assert "total" in data


def test_api_alert_update_status():
    token = get_admin_token()
    list_res = client.get("/api/alerts?page=1&page_size=1", headers={"Authorization": f"Bearer {token}"})
    items = list_res.json().get("items", [])
    if items:
        alert_id = items[0]["id"]
        patch_res = client.patch(
            f"/api/alerts/{alert_id}",
            json={"status": "INVESTIGATING"},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert patch_res.status_code == 200
        assert patch_res.json()["status"] == "INVESTIGATING"


# ─── Incidents Module Tests ───
def test_api_incidents_crud():
    token = get_admin_token()
    # Create incident
    create_res = client.post(
        "/api/incidents",
        json={"title": "Test Integration Incident", "description": "Testing incident workflow", "severity": "HIGH"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert create_res.status_code == 200
    incident_id = create_res.json()["id"]

    # Get incident
    get_res = client.get(f"/api/incidents/{incident_id}", headers={"Authorization": f"Bearer {token}"})
    assert get_res.status_code == 200
    assert get_res.json()["title"] == "Test Integration Incident"

    # Update incident status
    patch_res = client.patch(
        f"/api/incidents/{incident_id}",
        json={"status": "CONTAINED"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["status"] == "CONTAINED"


# ─── Detection Rules Module Tests ───
def test_api_rules_list_and_create():
    token = get_admin_token()
    # Create new rule
    create_res = client.post(
        "/api/rules",
        json={
            "name": f"Rule-{uuid.uuid4().hex[:6]}",
            "description": "Custom test rule",
            "source": "behavioral",
            "severity": "HIGH",
            "mitre_technique_id": "T1046",
        },
        headers={"Authorization": f"Bearer {token}"},
    )
    assert create_res.status_code == 200
    rule_id = create_res.json()["id"]

    # Toggle rule
    patch_res = client.patch(
        f"/api/rules/{rule_id}",
        json={"enabled": False},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["enabled"] is False


# ─── MITRE ATT&CK Module Tests ───
def test_api_mitre_techniques():
    token = get_admin_token()
    res = client.get("/api/mitre/techniques", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert isinstance(res.json(), list)


def test_api_mitre_matrix():
    token = get_admin_token()
    res = client.get("/api/mitre/matrix", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, dict)


# ─── Sensor Ingestion Adapter API Tests ───
def test_api_ingest_suricata():
    eve_payload = {
        "timestamp": "2026-08-15T12:00:00.000000Z",
        "event_type": "alert",
        "src_ip": "185.220.101.5",
        "dest_ip": "10.0.1.10",
        "src_port": 50000,
        "dest_port": 80,
        "proto": "TCP",
        "alert": {
            "action": "allowed",
            "gid": 1,
            "signature_id": 2001001,
            "signature": "ET MALWARE Suspicious User-Agent",
            "severity": 1
        }
    }
    res = client.post("/api/ingest/suricata", json=eve_payload)
    assert res.status_code == 200
    assert res.json()["status"] == "ingested"


def test_api_ingest_zeek():
    zeek_payload = {
        "ts": 1723723300.0,
        "id.orig_h": "10.0.1.15",
        "id.orig_p": 51234,
        "id.resp_h": "203.0.113.10",
        "id.resp_p": 443,
        "proto": "tcp",
        "conn_state": "SF",
        "orig_bytes": 500,
        "resp_bytes": 2000,
        "duration": 0.8
    }
    res = client.post("/api/ingest/zeek", json=zeek_payload)
    assert res.status_code == 200
    assert res.json()["status"] == "ingested"


# ─── Audit Log Module Tests ───
def test_api_audit_logs():
    token = get_admin_token()
    res = client.get("/api/audit?page=1&page_size=10", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    data = res.json()
    assert "items" in data
    assert "total" in data


# ─── RBAC Access Control Tests ───
def test_api_rbac_analyst_denied_audit():
    """Verify that Analyst role is forbidden from viewing admin audit logs."""
    analyst_token = get_analyst_token()
    res = client.get("/api/audit", headers={"Authorization": f"Bearer {analyst_token}"})
    assert res.status_code == 403


# ─── Dataset & Forensics Ingestion Tests ───
def test_api_dataset_scenarios():
    token = get_admin_token()
    res = client.get("/api/dataset/scenarios", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 5
    assert any(s["id"] == "apt_ransomware" for s in data)
    assert any(s["id"] == "ddos_botnet" for s in data)


def test_api_dataset_load_default():
    token = get_admin_token()
    res = client.post(
        "/api/dataset/load-default",
        json={"scenario_id": "apt_ransomware", "count": 10},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["dataset_type"] == "default_benchmark"
    assert data["events_ingested"] == 10
    assert "alerts_triggered" in data


def test_api_dataset_upload_custom_csv():
    token = get_admin_token()
    csv_content = (
        "src_ip,dest_ip,protocol,event_type,severity,payload_summary\n"
        "192.168.1.105,10.0.0.1,TCP,PORT_SCAN,HIGH,Nmap SYN sweep probe\n"
        "192.168.1.106,10.0.0.1,HTTP,SQL_INJECTION,CRITICAL,admin' OR '1'='1'\n"
    ).encode("utf-8")

    files = {"file": ("test_attack_dataset.csv", csv_content, "text/csv")}
    res = client.post(
        "/api/dataset/upload",
        files=files,
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["records_parsed"] == 2
    assert data["events_ingested"] == 2
    assert data["alerts_triggered"] >= 1


def test_api_reports_executive_summary():
    token = get_admin_token()
    res = client.get("/api/reports/executive-summary/html", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert "ARES-X" in res.text
    assert "Threat" in res.text


def test_api_reports_incident_html_and_json():
    token = get_admin_token()
    # First get an incident
    inc_res = client.get("/api/incidents", headers={"Authorization": f"Bearer {token}"})
    assert inc_res.status_code == 200
    items = inc_res.json()["items"]
    if len(items) > 0:
        inc_id = items[0]["id"]
        # HTML Report
        res_html = client.get(f"/api/reports/incident/{inc_id}/html", headers={"Authorization": f"Bearer {token}"})
        assert res_html.status_code == 200
        assert "ARES-X Incident Forensic Report" in res_html.text

        # JSON Report
        res_json = client.get(f"/api/reports/incident/{inc_id}/json", headers={"Authorization": f"Bearer {token}"})
        assert res_json.status_code == 200
        assert "incident" in res_json.json()

        # Send Email Report
        res_email = client.post(
            f"/api/reports/incident/{inc_id}/send-email",
            json={"recipient": "prateekpawar0226@gmail.com"},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert res_email.status_code == 200
        assert res_email.json()["status"] == "success"


def test_api_reports_test_notification():
    token = get_admin_token()
    res = client.post(
        "/api/reports/test-notification",
        json={"recipient": "prateekpawar0226@gmail.com"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res.status_code == 200
    assert res.json()["status"] == "success"


def test_api_reports_notification_outbox():
    token = get_admin_token()
    res = client.get("/api/reports/notifications", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert isinstance(res.json(), list)


# ─── Connected Personal Devices & Sensor Ingestion Tests ───
def test_api_agent_lifecycle_and_live_ingest():
    # 1. Register new personal device agent
    reg_res = client.post("/api/ingest/agent-register", json={
        "device_name": "Personal-HomeLab-Server",
        "os_type": "Ubuntu Linux",
        "os_version": "22.04 LTS",
        "ip_address": "192.168.1.120",
    })
    assert reg_res.status_code == 200
    reg_data = reg_res.json()
    assert reg_data["status"] == "success"
    dev_id = reg_data["device_id"]

    # 2. Send keep-alive heartbeat
    hb_res = client.post("/api/ingest/agent-heartbeat", json={
        "device_id": dev_id,
        "hostname": "Personal-HomeLab-Server",
        "packets_sent": 50,
    })
    assert hb_res.status_code == 200

    # 3. List connected agents
    agents_res = client.get("/api/ingest/agents")
    assert agents_res.status_code == 200
    agents_list = agents_res.json()
    assert any(a["device_id"] == dev_id for a in agents_list)

    # 4. Ingest live network telemetry
    live_res = client.post("/api/ingest/live", json={
        "source_ip": "192.168.1.200",
        "destination_ip": "10.0.1.15",
        "protocol": "TCP",
        "destination_port": 80,
        "payload_summary": "HTTP GET /index.html",
        "device_id": dev_id,
    })
    assert live_res.status_code == 200
    assert live_res.json()["status"] == "ingested"
    assert "event_id" in live_res.json()


