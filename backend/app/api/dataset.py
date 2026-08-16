"""ARES-X IDPS — Unified Dataset & Forensics Ingestion API Routes"""
import os
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Body
from sqlalchemy.orm import Session
from app.database import get_db
from app.security.jwt_handler import get_current_user
from app.models.user import User
from app.models.audit import AuditLog
from app.services.dataset_service import DatasetService
from app.config import settings

router = APIRouter(prefix="/dataset", tags=["Dataset Forensics & Ingestion"])

# In-memory history of recent dataset ingestions
ingestion_history = []


@router.get("/scenarios")
def get_default_scenarios(
    current_user: User = Depends(get_current_user),
):
    """List all available pre-packaged benchmark threat datasets."""
    return DatasetService.list_default_scenarios()


@router.post("/load-default")
def load_default_scenario(
    payload: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Load and execute a curated benchmark dataset through the IDPS engine."""
    scenario_id = payload.get("scenario_id")
    count = int(payload.get("count", 15))

    if not scenario_id:
        raise HTTPException(status_code=400, detail="scenario_id is required")

    try:
        results = DatasetService.load_default_dataset(db, scenario_id=scenario_id, count=min(count, 50))
        
        # Log to audit trail
        audit = AuditLog(
            id=str(uuid.uuid4()),
            actor_user_id=current_user.id,
            actor_username=current_user.username,
            action="DATASET_DEFAULT_LOAD",
            target_type="dataset",
            target_id=scenario_id,
            details=f"Loaded default dataset '{results['scenario']}' ({results['events_ingested']} events, {results['alerts_triggered']} alerts)",
            status="success",
        )
        db.add(audit)
        db.commit()

        entry = {
            "id": str(uuid.uuid4()),
            "name": results["scenario"],
            "type": "Default Benchmark",
            "loaded_by": current_user.username,
            "events": results["events_ingested"],
            "alerts": results["alerts_triggered"],
            "incidents": results["incidents_correlated"],
            "timestamp": results["timestamp"],
        }
        ingestion_history.insert(0, entry)

        return results
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load dataset: {str(e)}")


@router.post("/upload")
async def upload_custom_dataset(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Upload ANY custom dataset (CSV, JSON, JSONL, PCAP, PCAPNG, LOG, TXT) for analysis."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file selected")

    content = await file.read()
    if len(content) > settings.max_upload_bytes:
        raise HTTPException(
            status_code=400,
            detail=f"Dataset file exceeds maximum allowed size ({settings.MAX_UPLOAD_SIZE_MB}MB)",
        )

    try:
        results = DatasetService.parse_and_ingest_custom_file(
            db, filename=file.filename, content=content
        )

        # Audit trail
        audit = AuditLog(
            id=str(uuid.uuid4()),
            actor_user_id=current_user.id,
            actor_username=current_user.username,
            action="DATASET_CUSTOM_UPLOAD",
            target_type="dataset",
            target_id=file.filename,
            details=f"Uploaded custom dataset {file.filename} ({results['events_ingested']} events, {results['alerts_triggered']} alerts)",
            status="success",
        )
        db.add(audit)
        db.commit()

        entry = {
            "id": str(uuid.uuid4()),
            "name": file.filename,
            "type": "Custom Upload",
            "loaded_by": current_user.username,
            "events": results["events_ingested"],
            "alerts": results["alerts_triggered"],
            "incidents": results["incidents_correlated"],
            "timestamp": results["timestamp"],
        }
        ingestion_history.insert(0, entry)

        return results
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Dataset processing error: {str(e)}")


@router.get("/history")
def get_ingestion_history(
    current_user: User = Depends(get_current_user),
):
    """Get list of recently ingested custom and default datasets."""
    return ingestion_history[:20]
