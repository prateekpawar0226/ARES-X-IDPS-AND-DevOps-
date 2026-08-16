"""ARES-X IDPS - Detection Rules API Routes"""
import uuid
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.database import get_db
from app.security.jwt_handler import get_current_user
from app.security.rbac import is_analyst_or_above
from app.models.user import User
from app.models.detection_rule import DetectionRule
from app.schemas import RuleResponse, RuleCreate, RuleUpdate
from datetime import datetime, timezone
from typing import Optional

router = APIRouter(prefix="/rules", tags=["Detection Rules"])


@router.get("")
def list_rules(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    source: Optional[str] = None,
    enabled: Optional[bool] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List detection rules."""
    query = db.query(DetectionRule)
    if source:
        query = query.filter(DetectionRule.source == source)
    if enabled is not None:
        query = query.filter(DetectionRule.enabled == enabled)

    total = query.count()
    items = query.order_by(desc(DetectionRule.created_at)).offset(
        (page - 1) * page_size
    ).limit(page_size).all()

    return {
        "items": [RuleResponse.model_validate(r) for r in items],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (total + page_size - 1) // page_size),
    }


@router.get("/{rule_id}")
def get_rule(
    rule_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a single rule."""
    rule = db.query(DetectionRule).filter(DetectionRule.id == rule_id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")
    return RuleResponse.model_validate(rule)


@router.post("")
def create_rule(
    data: RuleCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new detection rule."""
    if not is_analyst_or_above(current_user):
        raise HTTPException(status_code=403, detail="Insufficient permissions")

    rule = DetectionRule(
        id=str(uuid.uuid4()),
        name=data.name,
        description=data.description,
        source=data.source,
        expression=data.expression,
        severity=data.severity,
        confidence=data.confidence,
        mitre_technique_id=data.mitre_technique_id,
        detection_type=data.detection_type,
        threshold=data.threshold,
        time_window_seconds=data.time_window_seconds,
        created_by=current_user.username,
    )
    db.add(rule)
    db.commit()
    db.refresh(rule)
    return RuleResponse.model_validate(rule)


@router.patch("/{rule_id}")
def update_rule(
    rule_id: str,
    update: RuleUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update a detection rule."""
    if not is_analyst_or_above(current_user):
        raise HTTPException(status_code=403, detail="Insufficient permissions")

    rule = db.query(DetectionRule).filter(DetectionRule.id == rule_id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")

    for field, value in update.model_dump(exclude_unset=True).items():
        setattr(rule, field, value)

    rule.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(rule)
    return RuleResponse.model_validate(rule)
