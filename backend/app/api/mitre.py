"""ARES-X IDPS - MITRE ATT&CK API Routes"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.security.jwt_handler import get_current_user
from app.models.user import User
from app.models.mitre import MitreTechnique
from app.models.alert import Alert
from app.schemas import MitreResponse
from app.services.mitre_service import MitreService

router = APIRouter(prefix="/mitre", tags=["MITRE ATT&CK"])


@router.get("/techniques")
def list_techniques(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all MITRE ATT&CK techniques."""
    if db.query(MitreTechnique).count() == 0:
        MitreService.seed_mitre_data(db)

    techniques = db.query(MitreTechnique).all()

    result = []
    for t in techniques:
        # Count linked alerts
        alert_count = db.query(Alert).filter(
            Alert.mitre_technique_id == t.technique_id
        ).count()

        result.append({
            **MitreResponse.model_validate(t).model_dump(),
            "detection_count": str(alert_count),
            "alert_count": alert_count,
        })

    return result


@router.get("/techniques/{technique_id}")
def get_technique(
    technique_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a specific MITRE technique with linked alerts."""
    if db.query(MitreTechnique).count() == 0:
        MitreService.seed_mitre_data(db)

    technique = db.query(MitreTechnique).filter(
        MitreTechnique.technique_id == technique_id
    ).first()
    if not technique:
        raise HTTPException(status_code=404, detail=f"MITRE Technique '{technique_id}' not found")

    # Get linked alerts
    alerts = db.query(Alert).filter(
        Alert.mitre_technique_id == technique.technique_id
    ).order_by(Alert.created_at.desc()).limit(50).all()

    return {
        **MitreResponse.model_validate(technique).model_dump(),
        "technique_id": technique.technique_id,
        "name": technique.name,
        "tactic": technique.tactic,
        "description": technique.description,
        "url": technique.url,
        "alert_count": len(alerts),
        "linked_alerts": [
            {
                "id": a.id,
                "title": a.title,
                "severity": a.severity,
                "risk_score": a.risk_score,
                "source_ip": a.source_ip,
                "created_at": a.created_at.isoformat() if a.created_at else None,
            }
            for a in alerts
        ],
    }


@router.get("/matrix")
def get_mitre_matrix(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get MITRE ATT&CK matrix view organized by tactic."""
    if db.query(MitreTechnique).count() == 0:
        MitreService.seed_mitre_data(db)

    techniques = db.query(MitreTechnique).all()

    tactics_map = {}
    for t in techniques:
        tactic = t.tactic
        if tactic not in tactics_map:
            tactics_map[tactic] = []

        alert_count = db.query(Alert).filter(
            Alert.mitre_technique_id == t.technique_id
        ).count()

        tactics_map[tactic].append({
            "id": t.technique_id,
            "technique_id": t.technique_id,
            "name": t.name,
            "tactic": t.tactic,
            "description": t.description,
            "url": t.url,
            "alert_count": alert_count,
            "detection_count": alert_count,
        })

    tactics_list = [
        {
            "id": tactic_name.lower().replace(" ", "_"),
            "name": tactic_name,
            "techniques": techs,
        }
        for tactic_name, techs in tactics_map.items()
    ]

    return {
        "tactics": tactics_list,
        "total_tactics": len(tactics_list),
        "total_techniques": len(techniques),
    }
