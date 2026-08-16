"""ARES-X IDPS - Event Model"""
import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Integer, Float, Text
from app.database import Base


class Event(Base):
    __tablename__ = "events"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    event_time = Column(DateTime, nullable=False, index=True)
    ingestion_time = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    source = Column(String(50), nullable=False)  # suricata, zeek, pcap, demo
    event_type = Column(String(100), nullable=False, index=True)
    source_ip = Column(String(45), nullable=True, index=True)
    destination_ip = Column(String(45), nullable=True, index=True)
    source_port = Column(Integer, nullable=True)
    destination_port = Column(Integer, nullable=True)
    protocol = Column(String(20), nullable=True)
    payload_summary = Column(Text, nullable=True)
    raw_data = Column(Text, nullable=True)
    schema_version = Column(String(10), default="1.0")
    processing_status = Column(String(20), default="processed")
    severity = Column(String(20), nullable=True)
    bytes_sent = Column(Integer, default=0)
    bytes_received = Column(Integer, default=0)
    packets = Column(Integer, default=0)
    duration = Column(Float, default=0.0)
    geo_source = Column(String(100), nullable=True)
    geo_destination = Column(String(100), nullable=True)
