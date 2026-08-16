"""ARES-X IDPS - Alert Model"""
import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Float, Text, Integer
from app.database import Base
import enum


class AlertSeverity(str, enum.Enum):
    CRITICAL = "CRITICAL"
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"
    INFO = "INFO"


class AlertStatus(str, enum.Enum):
    NEW = "NEW"
    ACKNOWLEDGED = "ACKNOWLEDGED"
    INVESTIGATING = "INVESTIGATING"
    RESOLVED = "RESOLVED"
    FALSE_POSITIVE = "FALSE_POSITIVE"


class DetectionMethod(str, enum.Enum):
    SIGNATURE = "SIGNATURE"
    BEHAVIORAL = "BEHAVIORAL"
    ANOMALY = "ANOMALY"
    CORRELATION = "CORRELATION"
    SURICATA = "SURICATA"
    ZEEK = "ZEEK"


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    event_id = Column(String, nullable=True, index=True)
    title = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    severity = Column(String(20), nullable=False, index=True)
    confidence = Column(Float, default=0.0)
    risk_score = Column(Float, default=0.0)
    detection_method = Column(String(50), nullable=False)
    detection_type = Column(String(100), nullable=True)
    rule_id = Column(String, nullable=True)
    mitre_technique_id = Column(String(20), nullable=True)
    mitre_tactic = Column(String(100), nullable=True)
    source_ip = Column(String(45), nullable=True)
    destination_ip = Column(String(45), nullable=True)
    source_port = Column(Integer, nullable=True)
    destination_port = Column(Integer, nullable=True)
    protocol = Column(String(20), nullable=True)
    evidence = Column(Text, nullable=True)  # JSON string
    explanation = Column(Text, nullable=True)
    status = Column(String(20), default="NEW", index=True)
    incident_id = Column(String, nullable=True, index=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc),
                        onupdate=lambda: datetime.now(timezone.utc))
    acknowledged_by = Column(String, nullable=True)
    resolved_at = Column(DateTime, nullable=True)
