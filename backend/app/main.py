"""ARES-X IDPS — Main FastAPI Application

Adaptive Real-Time Enterprise Security & Intrusion Defense Platform
"""
import uuid
import asyncio
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, Request, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.database import init_db, SessionLocal
from app.services.auth_service import AuthService
from app.services.mitre_service import MitreService
from app.services.demo_service import DemoService
from app.websocket import ws_manager

# Import API routers
from app.api import auth, dashboard, events, alerts, incidents, rules, mitre, health, audit, pcap, ingest, dataset, reports



# ─── Background task for demo mode ───
demo_task = None


async def demo_event_loop():
    """Background task that generates demo events periodically."""
    while True:
        try:
            await asyncio.sleep(settings.DEMO_EVENT_INTERVAL_SECONDS)
            db = SessionLocal()
            try:
                result = DemoService.generate_event(db)
                event = result["event"]

                # Broadcast via WebSocket
                await ws_manager.send_event({
                    "id": event.id,
                    "event_type": event.event_type,
                    "source_ip": event.source_ip,
                    "destination_ip": event.destination_ip,
                    "protocol": event.protocol,
                    "severity": event.severity,
                    "source": event.source,
                    "timestamp": event.event_time.isoformat() if event.event_time else None,
                })

                for alert in result["alerts"]:
                    await ws_manager.send_alert({
                        "id": alert.id,
                        "title": alert.title,
                        "severity": alert.severity,
                        "risk_score": alert.risk_score,
                        "source_ip": alert.source_ip,
                        "detection_type": alert.detection_type,
                        "timestamp": alert.created_at.isoformat() if alert.created_at else None,
                    })
            finally:
                db.close()
        except asyncio.CancelledError:
            break
        except Exception as e:
            print(f"[Demo Loop Error] {e}")
            await asyncio.sleep(5)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan: startup and shutdown."""
    global demo_task

    # Startup
    print("=" * 60)
    print(f"  ARES-X IDPS v{settings.APP_VERSION}")
    print(f"  Environment: {settings.APP_ENV}")
    print(f"  Lite Mode: {settings.LITE_MODE}")
    print("=" * 60)

    # Initialize database
    init_db()

    # Seed data
    db = SessionLocal()
    try:
        AuthService.create_default_admin(db)
        MitreService.seed_mitre_data(db)
        DemoService.seed_initial_data(db)
        print("[+] Database initialized and seeded")
    finally:
        db.close()

    # Start demo event loop
    if settings.DEMO_MODE_ENABLED:
        demo_task = asyncio.create_task(demo_event_loop())
        print("[+] Safe Demo Mode enabled")

    print(f"[+] Server ready at http://{settings.HOST}:{settings.PORT}")
    print(f"[+] API docs at http://{settings.HOST}:{settings.PORT}/docs")
    print("=" * 60)

    yield

    # Shutdown
    if demo_task:
        demo_task.cancel()
        try:
            await demo_task
        except asyncio.CancelledError:
            pass
    print("[*] ARES-X IDPS shutting down")


# ─── Create FastAPI app ───
app = FastAPI(
    title="ARES-X IDPS",
    description="Adaptive Real-Time Enterprise Security & Intrusion Defense Platform",
    version=settings.APP_VERSION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─── Middleware ───
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    """Add security headers and request ID to all responses."""
    request_id = str(uuid.uuid4())
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Cache-Control"] = "no-store"
    return response


# ─── Exception handlers ───
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Global exception handler — never expose internal traces."""
    return JSONResponse(
        status_code=500,
        content={
            "error": "internal_error",
            "message": "An unexpected error occurred",
            "request_id": request.headers.get("X-Request-ID", "unknown"),
        },
    )


# ─── Register API routers ───
app.include_router(auth.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")
app.include_router(events.router, prefix="/api")
app.include_router(alerts.router, prefix="/api")
app.include_router(incidents.router, prefix="/api")
app.include_router(rules.router, prefix="/api")
app.include_router(mitre.router, prefix="/api")
app.include_router(health.router, prefix="/api")
app.include_router(audit.router, prefix="/api")
app.include_router(pcap.router, prefix="/api")
app.include_router(ingest.router, prefix="/api")
app.include_router(dataset.router, prefix="/api")
app.include_router(reports.router, prefix="/api")



# ─── Demo Mode API ───
@app.post("/api/demo/generate", tags=["Demo"])
def generate_demo_events(
    count: int = 5,
    db=None,
):
    """Generate demo events on demand."""
    from app.database import SessionLocal
    db = SessionLocal()
    try:
        results = DemoService.generate_batch(db, count=min(count, 50))
        return {"message": f"Generated {results['events']} events", **results}
    finally:
        db.close()


@app.get("/api/demo/status", tags=["Demo"])
def get_demo_status():
    """Get demo mode status."""
    return {
        "enabled": settings.DEMO_MODE_ENABLED,
        "interval_seconds": settings.DEMO_EVENT_INTERVAL_SECONDS,
        "running": demo_task is not None and not demo_task.done() if demo_task else False,
    }


# ─── WebSocket endpoints ───
@app.websocket("/ws/events")
async def websocket_events(websocket: WebSocket):
    """WebSocket endpoint for real-time events."""
    await ws_manager.connect(websocket, "events")
    try:
        while True:
            data = await websocket.receive_text()
            # Echo back for keepalive
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, "events")


@app.websocket("/ws/alerts")
async def websocket_alerts(websocket: WebSocket):
    """WebSocket endpoint for real-time alerts."""
    await ws_manager.connect(websocket, "alerts")
    try:
        while True:
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, "alerts")


@app.websocket("/ws/system")
async def websocket_system(websocket: WebSocket):
    """WebSocket endpoint for system updates."""
    await ws_manager.connect(websocket, "system")
    try:
        while True:
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, "system")


# ─── Root & Orchestrator Probes ───
@app.get("/api", tags=["Root"])
def api_root():
    return {
        "name": "ARES-X IDPS API",
        "version": settings.APP_VERSION,
        "status": "operational",
        "docs": f"http://{settings.HOST}:{settings.PORT}/docs",
    }


@app.get("/health", tags=["Root"])
def root_health():
    return {"status": "healthy", "version": settings.APP_VERSION}


@app.get("/ready", tags=["Root"])
def root_ready():
    return {"status": "ready", "version": settings.APP_VERSION}


@app.get("/version", tags=["Root"])
def root_version():
    return {
        "application": "ARES-X IDPS",
        "version": settings.APP_VERSION,
        "environment": settings.APP_ENV,
        "architecture": "devsecops-laptop-first",
    }


# ─── Production Frontend SPA Static File Serving ───
import os
from fastapi import HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

FRONTEND_DIST_PATHS = [
    os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"),
    os.path.join(os.getcwd(), "frontend", "dist"),
    os.path.join(os.getcwd(), "dist"),
    os.path.join(os.path.dirname(__file__), "..", "..", "dist"),
]

FRONTEND_DIST = None
for path in FRONTEND_DIST_PATHS:
    if os.path.exists(path) and os.path.exists(os.path.join(path, "index.html")):
        FRONTEND_DIST = os.path.abspath(path)
        break

if FRONTEND_DIST:
    assets_dir = os.path.join(FRONTEND_DIST, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="static_assets")

    @app.get("/{full_path:path}", tags=["Frontend SPA"])
    async def serve_spa_frontend(full_path: str):
        if full_path.startswith("api") or full_path.startswith("ws") or full_path.startswith("docs") or full_path.startswith("redoc") or full_path == "openapi.json":
            raise HTTPException(status_code=404, detail="API Endpoint Not Found")

        file_path = os.path.join(FRONTEND_DIST, full_path)
        if os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(FRONTEND_DIST, "index.html"))
else:
    @app.get("/", tags=["Root"])
    def root():
        return {
            "name": "ARES-X IDPS",
            "version": settings.APP_VERSION,
            "status": "operational",
            "docs": f"http://{settings.HOST}:{settings.PORT}/docs",
        }

