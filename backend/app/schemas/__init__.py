"""ARES-X IDPS - Pydantic Schemas"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


# ─── Auth Schemas ───
class LoginRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=100)
    password: str = Field(..., min_length=6, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: "UserResponse"


class RefreshRequest(BaseModel):
    refresh_token: str


# ─── User Schemas ───
class UserResponse(BaseModel):
    id: str
    username: str
    email: Optional[str] = None
    role: str
    is_active: bool
    full_name: Optional[str] = None
    created_at: datetime
    last_login: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=100)
    password: str = Field(..., min_length=8, max_length=128)
    email: Optional[str] = None
    role: str = "ANALYST"
    full_name: Optional[str] = None


# ─── Event Schemas ───
class EventResponse(BaseModel):
    id: str
    event_time: datetime
    ingestion_time: datetime
    source: str
    event_type: str
    source_ip: Optional[str] = None
    destination_ip: Optional[str] = None
    source_port: Optional[int] = None
    destination_port: Optional[int] = None
    protocol: Optional[str] = None
    payload_summary: Optional[str] = None
    severity: Optional[str] = None
    bytes_sent: int = 0
    bytes_received: int = 0
    packets: int = 0
    duration: float = 0.0
    processing_status: str = "processed"

    class Config:
        from_attributes = True


class EventCreate(BaseModel):
    event_type: str
    source: str = "manual"
    source_ip: Optional[str] = None
    destination_ip: Optional[str] = None
    source_port: Optional[int] = None
    destination_port: Optional[int] = None
    protocol: Optional[str] = None
    payload_summary: Optional[str] = None
    severity: Optional[str] = None
    raw_data: Optional[str] = None


# ─── Alert Schemas ───
class AlertResponse(BaseModel):
    id: str
    event_id: Optional[str] = None
    title: str
    description: Optional[str] = None
    severity: str
    confidence: float
    risk_score: float
    detection_method: str
    detection_type: Optional[str] = None
    rule_id: Optional[str] = None
    mitre_technique_id: Optional[str] = None
    mitre_tactic: Optional[str] = None
    source_ip: Optional[str] = None
    destination_ip: Optional[str] = None
    source_port: Optional[int] = None
    destination_port: Optional[int] = None
    protocol: Optional[str] = None
    evidence: Optional[str] = None
    explanation: Optional[str] = None
    status: str
    incident_id: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AlertUpdate(BaseModel):
    status: Optional[str] = None
    acknowledged_by: Optional[str] = None
    incident_id: Optional[str] = None


# ─── Incident Schemas ───
class IncidentResponse(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    severity: str
    risk_score: float
    status: str
    alert_count: str = "0"
    source_ips: Optional[str] = None
    destination_ips: Optional[str] = None
    mitre_techniques: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    assigned_to: Optional[str] = None
    resolved_at: Optional[datetime] = None
    timeline: Optional[str] = None

    class Config:
        from_attributes = True


class IncidentCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=500)
    description: Optional[str] = None
    severity: str = "MEDIUM"
    alert_ids: list[str] = []


class IncidentUpdate(BaseModel):
    status: Optional[str] = None
    assigned_to: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[str] = None


# ─── Detection Rule Schemas ───
class RuleResponse(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    source: str
    expression: Optional[str] = None
    severity: str
    confidence: float
    mitre_technique_id: Optional[str] = None
    enabled: bool
    version: str
    detection_type: Optional[str] = None
    threshold: Optional[float] = None
    time_window_seconds: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True


class RuleCreate(BaseModel):
    name: str = Field(..., min_length=3, max_length=255)
    description: Optional[str] = None
    source: str = "signature"
    expression: Optional[str] = None
    severity: str = "MEDIUM"
    confidence: float = 0.8
    mitre_technique_id: Optional[str] = None
    detection_type: Optional[str] = None
    threshold: Optional[float] = None
    time_window_seconds: Optional[float] = None


class RuleUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    expression: Optional[str] = None
    severity: Optional[str] = None
    confidence: Optional[float] = None
    enabled: Optional[bool] = None
    mitre_technique_id: Optional[str] = None
    threshold: Optional[float] = None
    time_window_seconds: Optional[float] = None


# ─── MITRE Schemas ───
class MitreResponse(BaseModel):
    technique_id: str
    name: str
    tactic: str
    description: Optional[str] = None
    url: Optional[str] = None
    version: str = "ATT&CK v14"
    detection_count: str = "0"

    class Config:
        from_attributes = True


# ─── Audit Schemas ───
class AuditResponse(BaseModel):
    id: str
    actor_user_id: Optional[str] = None
    actor_username: Optional[str] = None
    action: str
    target_type: Optional[str] = None
    target_id: Optional[str] = None
    details: Optional[str] = None
    ip_address: Optional[str] = None
    status: str = "success"
    timestamp: datetime

    class Config:
        from_attributes = True


# ─── Dashboard Schemas ───
class DashboardSummary(BaseModel):
    total_events: int = 0
    total_alerts: int = 0
    critical_alerts: int = 0
    high_alerts: int = 0
    medium_alerts: int = 0
    low_alerts: int = 0
    active_incidents: int = 0
    resolved_incidents: int = 0
    events_today: int = 0
    alerts_today: int = 0
    top_source_ips: list = []
    top_detection_types: list = []
    severity_distribution: dict = {}
    system_status: str = "operational"
    sensor_status: dict = {}


class TimelinePoint(BaseModel):
    timestamp: str
    events: int = 0
    alerts: int = 0


# ─── Health Schemas ───
class HealthResponse(BaseModel):
    status: str = "healthy"
    version: str
    uptime_seconds: float
    cpu_percent: float
    memory_percent: float
    memory_used_mb: float
    disk_percent: float
    database_status: str
    sensors: dict = {}


class SensorStatus(BaseModel):
    name: str
    status: str  # online, degraded, offline
    last_check: Optional[datetime] = None
    events_received: int = 0


# ─── Pagination ───
class PaginatedResponse(BaseModel):
    items: list
    total: int
    page: int
    page_size: int
    total_pages: int


# ─── API Error ───
class APIError(BaseModel):
    error: str
    message: str
    request_id: Optional[str] = None
    status_code: int
