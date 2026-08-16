"""ARES-X IDPS - System Metric Model"""
import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Float
from app.database import Base


class SystemMetric(Base):
    __tablename__ = "system_metrics"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
    cpu_percent = Column(Float, default=0.0)
    memory_percent = Column(Float, default=0.0)
    memory_used_mb = Column(Float, default=0.0)
    disk_percent = Column(Float, default=0.0)
    disk_used_gb = Column(Float, default=0.0)
    events_per_second = Column(Float, default=0.0)
    alerts_per_minute = Column(Float, default=0.0)
    active_connections = Column(Float, default=0.0)


class AnomalyScore(Base):
    __tablename__ = "anomaly_scores"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    event_id = Column(String, nullable=False, index=True)
    model = Column(String(50), nullable=False)
    score = Column(Float, nullable=False)
    threshold = Column(Float, nullable=False)
    is_anomaly = Column(String, default="false")
    features = Column(String, nullable=True)  # JSON
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
