"""ARES-X IDPS - Detection Rule Model"""
import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Boolean, Text, Float
from app.database import Base


class DetectionRule(Base):
    __tablename__ = "detection_rules"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False, unique=True)
    description = Column(Text, nullable=True)
    source = Column(String(50), nullable=False)  # signature, behavioral, anomaly
    expression = Column(Text, nullable=True)  # Rule logic/pattern
    severity = Column(String(20), nullable=False)
    confidence = Column(Float, default=0.8)
    mitre_technique_id = Column(String(20), nullable=True)
    enabled = Column(Boolean, default=True)
    version = Column(String(10), default="1.0")
    detection_type = Column(String(100), nullable=True)
    threshold = Column(Float, nullable=True)
    time_window_seconds = Column(Float, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc),
                        onupdate=lambda: datetime.now(timezone.utc))
    created_by = Column(String, nullable=True)
