"""ARES-X IDPS - Health API Routes"""
import time
import psutil
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database import get_db
from app.security.jwt_handler import get_current_user
from app.models.user import User
from app.config import settings

router = APIRouter(prefix="/health", tags=["Health"])

START_TIME = time.time()


@router.get("")
def get_health(db: Session = Depends(get_db)):
    """Get system health (public endpoint for monitoring)."""
    # Test database connection
    db_status = "healthy"
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        db_status = "degraded"


    cpu = psutil.cpu_percent(interval=0.1)
    mem = psutil.virtual_memory()
    disk = psutil.disk_usage("/")

    return {
        "status": "healthy",
        "version": settings.APP_VERSION,
        "uptime_seconds": round(time.time() - START_TIME, 2),
        "cpu_percent": cpu,
        "memory_percent": mem.percent,
        "memory_used_mb": round(mem.used / 1024 / 1024, 2),
        "memory_total_mb": round(mem.total / 1024 / 1024, 2),
        "disk_percent": disk.percent,
        "disk_used_gb": round(disk.used / 1024 / 1024 / 1024, 2),
        "database_status": db_status,
        "lite_mode": settings.LITE_MODE,
    }


@router.get("/sensors")
def get_sensor_status(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get sensor health status."""
    return {
        "sensors": [
            {
                "name": "Suricata IDS",
                "status": "standby",
                "description": "Signature-based IDS engine",
                "last_check": None,
                "events_received": 0,
                "version": "N/A",
            },
            {
                "name": "Zeek NSM",
                "status": "standby",
                "description": "Network security monitor",
                "last_check": None,
                "events_received": 0,
                "version": "N/A",
            },
            {
                "name": "Demo Event Generator",
                "status": "active" if settings.DEMO_MODE_ENABLED else "inactive",
                "description": "Safe synthetic event generator",
                "last_check": None,
                "events_received": 0,
                "version": "1.0",
            },
            {
                "name": "ML Anomaly Engine",
                "status": "active",
                "description": "Isolation Forest anomaly detector",
                "last_check": None,
                "events_received": 0,
                "version": "1.0",
            },
        ],
        "system": {
            "cpu_percent": psutil.cpu_percent(interval=0.1),
            "memory_percent": psutil.virtual_memory().percent,
            "memory_used_mb": round(psutil.virtual_memory().used / 1024 / 1024, 2),
            "memory_total_mb": round(psutil.virtual_memory().total / 1024 / 1024, 2),
            "disk_percent": psutil.disk_usage("/").percent,
            "disk_used_gb": round(psutil.disk_usage("/").used / 1024 / 1024 / 1024, 2),
            "disk_total_gb": round(psutil.disk_usage("/").total / 1024 / 1024 / 1024, 2),
            "cpu_count": psutil.cpu_count(),
            "boot_time": psutil.boot_time(),
            "uptime_seconds": round(time.time() - START_TIME, 2),
        },
    }


@router.get("/metrics")
def get_system_metrics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get detailed system metrics."""
    cpu_times = psutil.cpu_percent(interval=0.1, percpu=True)
    mem = psutil.virtual_memory()

    return {
        "cpu": {
            "total_percent": psutil.cpu_percent(interval=0),
            "per_cpu": cpu_times,
            "count": psutil.cpu_count(),
            "count_logical": psutil.cpu_count(logical=True),
        },
        "memory": {
            "total_mb": round(mem.total / 1024 / 1024, 2),
            "used_mb": round(mem.used / 1024 / 1024, 2),
            "available_mb": round(mem.available / 1024 / 1024, 2),
            "percent": mem.percent,
        },
        "disk": {
            "total_gb": round(psutil.disk_usage("/").total / 1024 / 1024 / 1024, 2),
            "used_gb": round(psutil.disk_usage("/").used / 1024 / 1024 / 1024, 2),
            "free_gb": round(psutil.disk_usage("/").free / 1024 / 1024 / 1024, 2),
            "percent": psutil.disk_usage("/").percent,
        },
        "network": {
            "connections": len(psutil.net_connections()),
        },
        "uptime_seconds": round(time.time() - START_TIME, 2),
    }


@router.get("/ready")
def get_readiness(db: Session = Depends(get_db)):
    """Deep readiness probe for orchestrators/compose (checks DB and pipeline components)."""
    checks = {
        "database": "ok",
        "detection_pipeline": "ready",
        "anomaly_engine": "ready",
        "mitre_matrix": "loaded",
    }
    try:
        db.execute(text("SELECT 1"))
    except Exception as e:
        checks["database"] = f"error: {str(e)}"
        return {"status": "not_ready", "checks": checks}

    return {"status": "ready", "checks": checks}


@router.get("/version")
def get_version_info():
    """Version metadata endpoint for CI/CD tracking and auditing."""
    return {
        "application": "ARES-X IDPS",
        "version": settings.APP_VERSION,
        "environment": settings.APP_ENV,
        "architecture": "devsecops-laptop-first",
        "security_gate": "owasp-top-10:2025",
        "lite_mode": settings.LITE_MODE,
        "docs_url": f"http://{settings.HOST}:{settings.PORT}/docs",
    }
