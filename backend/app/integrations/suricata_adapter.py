"""ARES-X IDPS — Suricata EVE JSON Integration Adapter
Normalizes Suricata EVE alerts and flow records into ARES-X Event & Alert entities.
Per 02-srs.md and 03-architecture.md
"""
import json
import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy.orm import Session
from app.models.event import Event
from app.models.alert import Alert
from app.services.detection_service import DetectionService


class SuricataAdapter:
    """Parses and normalizes Suricata EVE JSON records."""

    @staticmethod
    def parse_eve_record(eve_data: dict) -> dict:
        """Parse raw EVE JSON dictionary into normalized fields."""
        event_type = eve_data.get("event_type", "alert")
        timestamp_str = eve_data.get("timestamp")
        try:
            event_time = datetime.fromisoformat(timestamp_str.replace("Z", "+00:00")) if timestamp_str else datetime.now(timezone.utc)
        except Exception:
            event_time = datetime.now(timezone.utc)

        src_ip = eve_data.get("src_ip")
        dest_ip = eve_data.get("dest_ip")
        src_port = eve_data.get("src_port")
        dest_port = eve_data.get("dest_port")
        proto = eve_data.get("proto", "TCP")

        payload_summary = ""
        severity = "INFO"
        alert_info = eve_data.get("alert")

        if alert_info:
            payload_summary = alert_info.get("signature", "Suricata Alert")
            sev_num = alert_info.get("severity", 3)
            # Suricata 1=High/Critical, 2=Medium, 3=Low/Info
            if sev_num == 1:
                severity = "CRITICAL"
            elif sev_num == 2:
                severity = "HIGH"
            elif sev_num == 3:
                severity = "MEDIUM"
            else:
                severity = "LOW"
        else:
            payload_summary = f"Suricata {event_type} event"

        return {
            "event_time": event_time,
            "source": "suricata",
            "event_type": f"SURICATA_{event_type.upper()}",
            "source_ip": src_ip,
            "destination_ip": dest_ip,
            "source_port": src_port,
            "destination_port": dest_port,
            "protocol": proto,
            "payload_summary": payload_summary,
            "severity": severity,
            "raw_data": json.dumps(eve_data),
        }

    @staticmethod
    def ingest_eve_event(db: Session, eve_data: dict) -> tuple[Event, list[Alert]]:
        """Ingest Suricata event, normalize, store, and execute detection pipeline."""
        normalized = SuricataAdapter.parse_eve_record(eve_data)
        event = Event(
            id=str(uuid.uuid4()),
            **normalized
        )
        db.add(event)
        db.commit()
        db.refresh(event)

        alerts = DetectionService.run_detection(db, event)
        return event, alerts
