"""ARES-X IDPS — Zeek NSM Integration Adapter
Normalizes Zeek structured telemetry (conn.log, dns.log, http.log) into ARES-X Event entities.
Per 02-srs.md and 03-architecture.md
"""
import json
import uuid
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.event import Event
from app.models.alert import Alert
from app.services.detection_service import DetectionService


class ZeekAdapter:
    """Parses and normalizes Zeek network security monitoring logs."""

    @staticmethod
    def parse_conn_log(log_data: dict) -> dict:
        """Parse Zeek conn.log record into normalized event fields."""
        ts = log_data.get("ts")
        if isinstance(ts, (int, float)):
            event_time = datetime.fromtimestamp(ts, tz=timezone.utc)
        else:
            event_time = datetime.now(timezone.utc)

        src_ip = log_data.get("id.orig_h") or log_data.get("src_ip")
        dest_ip = log_data.get("id.resp_h") or log_data.get("dest_ip")
        src_port = log_data.get("id.orig_p") or log_data.get("src_port")
        dest_port = log_data.get("id.resp_p") or log_data.get("dest_port")
        proto = (log_data.get("proto") or "TCP").upper()
        
        orig_bytes = int(log_data.get("orig_bytes") or log_data.get("orig_ip_bytes") or 0)
        resp_bytes = int(log_data.get("resp_bytes") or log_data.get("resp_ip_bytes") or 0)
        duration = float(log_data.get("duration") or 0.0)
        orig_pkts = int(log_data.get("orig_pkts") or 1)
        resp_pkts = int(log_data.get("resp_pkts") or 0)

        conn_state = log_data.get("conn_state", "SF")
        # Identify suspicious state
        severity = "INFO"
        event_type = "ZEEK_CONNECTION"
        if conn_state in ["S0", "REJ", "RSTOS0"]:
            severity = "MEDIUM"
            event_type = "ZEEK_CONN_REJECTED"

        return {
            "event_time": event_time,
            "source": "zeek",
            "event_type": event_type,
            "source_ip": src_ip,
            "destination_ip": dest_ip,
            "source_port": int(src_port) if src_port else None,
            "destination_port": int(dest_port) if dest_port else None,
            "protocol": proto,
            "bytes_sent": orig_bytes,
            "bytes_received": resp_bytes,
            "packets": orig_pkts + resp_pkts,
            "duration": duration,
            "payload_summary": f"Zeek connection {conn_state} ({orig_bytes}B sent, {resp_bytes}B recv)",
            "severity": severity,
            "raw_data": json.dumps(log_data),
        }

    @staticmethod
    def ingest_zeek_event(db: Session, log_data: dict) -> tuple[Event, list[Alert]]:
        """Ingest Zeek event, normalize, persist, and run detection pipeline."""
        normalized = ZeekAdapter.parse_conn_log(log_data)
        event = Event(
            id=str(uuid.uuid4()),
            **normalized
        )
        db.add(event)
        db.commit()
        db.refresh(event)

        alerts = DetectionService.run_detection(db, event)
        return event, alerts
