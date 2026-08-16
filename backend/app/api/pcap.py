"""ARES-X IDPS - PCAP Lab API Routes"""
import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.database import get_db
from app.security.jwt_handler import get_current_user
from app.security.rbac import is_analyst_or_above
from app.models.user import User
from app.models.audit import AuditLog
from app.services.demo_service import DemoService
from app.config import settings, UPLOAD_DIR
from datetime import datetime, timezone

router = APIRouter(prefix="/pcap", tags=["PCAP Lab"])

# In-memory storage for PCAP analysis results
pcap_analyses = {}


@router.post("/upload")
async def upload_pcap(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Upload a PCAP file for analysis."""
    if not is_analyst_or_above(current_user):
        raise HTTPException(status_code=403, detail="Insufficient permissions")

    # Validate file
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided")

    # Check extension
    allowed_extensions = {".pcap", ".pcapng", ".cap"}
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type. Allowed: {', '.join(allowed_extensions)}",
        )

    # Check size
    content = await file.read()
    if len(content) > settings.max_upload_bytes:
        raise HTTPException(
            status_code=400,
            detail=f"File too large. Maximum: {settings.MAX_UPLOAD_SIZE_MB}MB",
        )

    # Save with server-generated name
    analysis_id = str(uuid.uuid4())
    safe_filename = f"{analysis_id}{ext}"
    filepath = UPLOAD_DIR / safe_filename

    with open(filepath, "wb") as f:
        f.write(content)

    # Log the upload
    audit = AuditLog(
        id=str(uuid.uuid4()),
        actor_user_id=current_user.id,
        actor_username=current_user.username,
        action="PCAP_UPLOAD",
        target_type="pcap",
        target_id=analysis_id,
        details=f"Uploaded {file.filename} ({len(content)} bytes)",
        status="success",
    )
    db.add(audit)
    db.commit()

    # Simulate PCAP analysis by generating demo events
    results = DemoService.generate_batch(db, count=15)

    # Store analysis results
    pcap_analyses[analysis_id] = {
        "id": analysis_id,
        "filename": file.filename,
        "size_bytes": len(content),
        "status": "completed",
        "uploaded_by": current_user.username,
        "uploaded_at": datetime.now(timezone.utc).isoformat(),
        "completed_at": datetime.now(timezone.utc).isoformat(),
        "results": results,
    }

    # Cleanup file after analysis
    try:
        os.remove(filepath)
    except OSError:
        pass

    return pcap_analyses[analysis_id]


@router.get("/{analysis_id}")
def get_pcap_analysis(
    analysis_id: str,
    current_user: User = Depends(get_current_user),
):
    """Get PCAP analysis status."""
    if analysis_id not in pcap_analyses:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return pcap_analyses[analysis_id]


@router.get("/{analysis_id}/results")
def get_pcap_results(
    analysis_id: str,
    current_user: User = Depends(get_current_user),
):
    """Get PCAP analysis results."""
    if analysis_id not in pcap_analyses:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return pcap_analyses[analysis_id].get("results", {})
