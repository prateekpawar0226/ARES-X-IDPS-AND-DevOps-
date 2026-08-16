"""ARES-X IDPS — Sensor Ingestion API Routes
Accepts structured telemetry from Suricata, Zeek, and external agents per 03-architecture.md
"""
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from app.database import get_db
from app.integrations.suricata_adapter import SuricataAdapter
from app.integrations.zeek_adapter import ZeekAdapter

router = APIRouter(prefix="/ingest", tags=["Ingestion"])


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
