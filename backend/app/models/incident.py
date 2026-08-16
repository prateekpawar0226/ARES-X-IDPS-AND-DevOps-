"""ARES-X IDPS - Incident Model"""
import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Float, Text, Table, ForeignKey
from app.database import Base
import enum


class IncidentStatus(str, enum.Enum):
    NEW = "NEW"
    INVESTIGATING = "INVESTIGATING"
    CONTAINED = "CONTAINED"
    RESOLVED = "RESOLVED"
    FALSE_POSITIVE = "FALSE_POSITIVE"


# Many-to-many association table
incident_alerts = Table(
    "incident_alerts",
    Base.metadata,
    Column("incident_id", String, ForeignKey("incidents.id"), primary_key=True),
    Column("alert_id", String, ForeignKey("alerts.id"), primary_key=True),
)


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    severity = Column(String(20), nullable=False)
    risk_score = Column(Float, default=0.0)
    status = Column(String(20), default="NEW", index=True)
    alert_count = Column(String, default="0")
    source_ips = Column(Text, nullable=True)  # JSON array
    destination_ips = Column(Text, nullable=True)  # JSON array
    mitre_techniques = Column(Text, nullable=True)  # JSON array
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc),
                        onupdate=lambda: datetime.now(timezone.utc))
    assigned_to = Column(String, nullable=True)
    resolved_at = Column(DateTime, nullable=True)
    timeline = Column(Text, nullable=True)  # JSON array of timeline events


class Evidence(Base):
    __tablename__ = "evidence"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    alert_id = Column(String, nullable=True, index=True)
    incident_id = Column(String, nullable=True, index=True)
    evidence_type = Column(String(50), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
