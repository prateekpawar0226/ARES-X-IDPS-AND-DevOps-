"""ARES-X IDPS — Universal Real-World Sensor Ingestion & Device Connectivity API Routes
Accepts structured telemetry from connected personal devices, Suricata, Zeek, Snort, and custom webhooks.
"""
import os
import uuid
import time
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Body, Response
from fastapi.responses import PlainTextResponse, FileResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.integrations.suricata_adapter import SuricataAdapter
from app.integrations.zeek_adapter import ZeekAdapter
from app.services.event_service import EventService
from app.services.detection_service import DetectionService

router = APIRouter(prefix="/ingest", tags=["Ingestion & Connected Devices"])

# In-memory registry of active personal devices and sensors
ACTIVE_AGENTS = {
    "local-core-engine": {
        "device_id": "local-core-engine",
        "device_name": "ARES-X SOC Core Master",
        "os_type": "Host OS",
        "os_version": "Embedded Linux / Windows Subsystem",
        "ip_address": "127.0.0.1",
        "agent_version": "2.5.0-community",
        "mode": "live-core",
        "status": "ONLINE",
        "last_heartbeat": datetime.now(timezone.utc).isoformat(),
        "packets_sent": 1420,
    }
}


@router.post("/suricata")
def ingest_suricata_eve(
    eve_record: dict = Body(...),
    db: Session = Depends(get_db),
):
    """Ingest a single Suricata EVE JSON alert or flow record."""
    try:
        event, alerts = SuricataAdapter.ingest_eve_event(db, eve_record)
        return {
            "status": "ingested",
            "event_id": event.id,
            "alerts_generated": len(alerts),
            "alerts": [a.title for a in alerts],
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Malformed Suricata EVE record: {str(e)}")


@router.post("/zeek")
def ingest_zeek_log(
    zeek_record: dict = Body(...),
    db: Session = Depends(get_db),
):
    """Ingest a Zeek conn.log record."""
    try:
        event, alerts = ZeekAdapter.ingest_zeek_event(db, zeek_record)
        return {
            "status": "ingested",
            "event_id": event.id,
            "alerts_generated": len(alerts),
            "alerts": [a.title for a in alerts],
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Malformed Zeek record: {str(e)}")


@router.post("/agent-register")
def register_personal_agent(
    payload: dict = Body(...),
):
    """Register a new personal computer, server, VM, or router as a connected sensor."""
    device_name = payload.get("device_name") or f"Sensor-{str(uuid.uuid4())[:6]}"
    device_id = str(uuid.uuid4())[:8]

    agent_record = {
        "device_id": device_id,
        "device_name": device_name,
        "os_type": payload.get("os_type", "Unknown OS"),
        "os_version": payload.get("os_version", "Generic"),
        "ip_address": payload.get("ip_address", "127.0.0.1"),
        "agent_version": payload.get("agent_version", "2.5.0"),
        "mode": payload.get("mode", "live-sniff"),
        "status": "ONLINE",
        "last_heartbeat": datetime.now(timezone.utc).isoformat(),
        "packets_sent": 0,
    }

    ACTIVE_AGENTS[device_id] = agent_record
    return {
        "status": "success",
        "message": f"Device '{device_name}' successfully registered with ARES-X IDPS.",
        "device_id": device_id,
        "token": f"ares-agent-tok-{uuid.uuid4().hex[:12]}",
    }


@router.post("/agent-heartbeat")
def record_agent_heartbeat(
    payload: dict = Body(...),
):
    """Keep-alive heartbeat from connected personal device."""
    dev_id = payload.get("device_id")
    if dev_id and dev_id in ACTIVE_AGENTS:
        ACTIVE_AGENTS[dev_id]["last_heartbeat"] = datetime.now(timezone.utc).isoformat()
        ACTIVE_AGENTS[dev_id]["packets_sent"] = payload.get("packets_sent", ACTIVE_AGENTS[dev_id]["packets_sent"])
        ACTIVE_AGENTS[dev_id]["status"] = payload.get("status", "ONLINE")
    elif dev_id:
        ACTIVE_AGENTS[dev_id] = {
            "device_id": dev_id,
            "device_name": payload.get("hostname", dev_id),
            "os_type": "Connected Endpoint",
            "os_version": "Client Device",
            "ip_address": payload.get("ip_address", "127.0.0.1"),
            "agent_version": "2.5.0",
            "mode": "live-telemetry",
            "status": "ONLINE",
            "last_heartbeat": datetime.now(timezone.utc).isoformat(),
            "packets_sent": payload.get("packets_sent", 1),
        }
    return {"status": "received", "timestamp": time.time()}


@router.get("/agents")
def list_connected_agents():
    """List all registered personal devices and active tool sensors."""
    return list(ACTIVE_AGENTS.values())


@router.post("/agent-unregister")
def unregister_personal_agent(
    payload: dict = Body(...),
):
    """Gracefully unregister or disconnect a personal device agent."""
    dev_id = payload.get("device_id")
    if dev_id and dev_id in ACTIVE_AGENTS:
        del ACTIVE_AGENTS[dev_id]
        return {"status": "success", "message": f"Device '{dev_id}' successfully unregistered."}
    return {"status": "success", "message": "Device was not registered or already removed."}


@router.delete("/agents/{device_id}")
def delete_registered_agent(device_id: str):
    """Remove a connected device from the active sensor registry."""
    if device_id in ACTIVE_AGENTS:
        del ACTIVE_AGENTS[device_id]
        return {"status": "success", "message": f"Device '{device_id}' removed from active registry."}
    raise HTTPException(status_code=404, detail="Device not found in active registry.")


@router.post("/live")
def ingest_live_telemetry(
    payload: dict = Body(...),
    db: Session = Depends(get_db),
):
    """Ingest live network packets or flow events from a personal device agent."""
    src_ip = payload.get("source_ip") or payload.get("src_ip") or "127.0.0.1"
    dest_ip = payload.get("destination_ip") or payload.get("dest_ip") or "10.0.1.1"
    proto = (payload.get("protocol") or payload.get("proto") or "TCP").upper()
    sport = int(payload.get("source_port") or payload.get("src_port") or 0)
    dport = int(payload.get("destination_port") or payload.get("dest_port") or 80)
    length = int(payload.get("length") or payload.get("bytes") or 64)
    summary = payload.get("payload_summary") or payload.get("summary") or f"Live telemetry flow on port {dport}"
    event_type = payload.get("event_type") or "LIVE_FLOW"
    dev_id = payload.get("device_id")

    # Update agent stats
    if dev_id and dev_id in ACTIVE_AGENTS:
        ACTIVE_AGENTS[dev_id]["packets_sent"] += 1
        ACTIVE_AGENTS[dev_id]["last_heartbeat"] = datetime.now(timezone.utc).isoformat()

    # Determine severity based on ports / signatures
    sev = "INFO"
    if dport in (22, 3389) and "burst" in summary.lower():
        sev = "HIGH"
    elif dport in (4444, 1337, 31337) or "c2" in summary.lower() or "exploit" in summary.lower():
        sev = "CRITICAL"

    event = EventService.create_event(
        db=db,
        source=f"agent:{dev_id or 'personal-device'}",
        event_type=event_type,
        source_ip=src_ip,
        destination_ip=dest_ip,
        source_port=sport,
        destination_port=dport,
        protocol=proto,
        payload_summary=summary,
        severity=sev,
        bytes_sent=length,
        bytes_received=0,
        packets=1,
        duration=0.01,
    )

    alerts = DetectionService.run_detection(db, event)

    return {
        "status": "ingested",
        "event_id": event.id,
        "alerts_generated": len(alerts),
        "alerts": [a.title for a in alerts],
    }


@router.post("/webhook/{tool_name}")
def ingest_universal_webhook(
    tool_name: str,
    payload: dict = Body(...),
    db: Session = Depends(get_db),
):
    """Universal webhook endpoint to accept logs/alerts from any external tool."""
    src_ip = payload.get("src_ip") or payload.get("source_ip") or payload.get("ip") or "192.168.1.100"
    dest_ip = payload.get("dest_ip") or payload.get("destination_ip") or payload.get("target") or "10.0.1.1"
    proto = payload.get("proto") or payload.get("protocol") or "TCP"
    summary = payload.get("message") or payload.get("alert") or payload.get("description") or f"Webhook event received from {tool_name}"
    severity = payload.get("severity", "MEDIUM").upper()

    event = EventService.create_event(
        db=db,
        source=f"webhook:{tool_name.lower()}",
        event_type=f"WEBHOOK_{tool_name.upper()}",
        source_ip=src_ip,
        destination_ip=dest_ip,
        source_port=int(payload.get("src_port", 0)),
        destination_port=int(payload.get("dest_port", 80)),
        protocol=proto,
        payload_summary=summary,
        severity=severity,
        bytes_sent=int(payload.get("bytes", 128)),
    )

    alerts = DetectionService.run_detection(db, event)

    return {
        "status": "success",
        "tool": tool_name,
        "event_id": event.id,
        "alerts_generated": len(alerts),
    }


@router.get("/download-agent")
def download_sensor_agent_script():
    """Download the standalone cross-platform Python sensor agent script."""
    # Look for ares_sensor_agent.py in scripts/ or current directory
    possible_paths = [
        os.path.join(os.path.dirname(__file__), "..", "..", "..", "scripts", "ares_sensor_agent.py"),
        os.path.join(os.getcwd(), "scripts", "ares_sensor_agent.py"),
        os.path.join(os.getcwd(), "ares_sensor_agent.py"),
    ]
    for p in possible_paths:
        if os.path.exists(p):
            return FileResponse(
                path=p,
                filename="ares_sensor_agent.py",
                media_type="text/x-python",
            )

    raise HTTPException(status_code=404, detail="Agent script not found on host filesystem.")

