# ═════════════════════════════════════════════════════════════
# ARES-X IDPS — Unified Full-Stack Production Container (Multi-Stage)
# Runs Frontend React SPA, FastAPI Backend, WebSockets, & ML Anomaly Engine
# 100% Self-Contained • Compatible with Render, Koyeb, Fly.io, Railway, & Free VPS
# ═════════════════════════════════════════════════════════════

# Stage 1: Build React Frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /build
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Python Backend Builder
FROM python:3.13-slim AS backend-builder
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends build-essential && rm -rf /var/lib/apt/lists/*
COPY backend/requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

# Stage 3: Final Production Runner
FROM python:3.13-slim AS runner
WORKDIR /app

# Security: Create non-root unprivileged service user
RUN groupadd -r ares && useradd -r -g ares -d /app -s /sbin/nologin ares

RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

COPY --from=backend-builder /root/.local /home/ares/.local
ENV PATH=/home/ares/.local/bin:$PATH
ENV PYTHONUNBUFFERED=1
ENV APP_ENV=production
ENV HOST=0.0.0.0
ENV PORT=8000
ENV DATABASE_URL=sqlite:///./data/aresx.db
ENV LITE_MODE=true
ENV DEMO_MODE_ENABLED=true
ENV CORS_ORIGINS="*"

# Copy backend source
COPY backend/ /app/

# Copy built frontend into dist directory for FastAPI SPA serving
COPY --from=frontend-builder /build/dist /app/dist

RUN mkdir -p /app/data && chown -R ares:ares /app

USER ares

EXPOSE 8000

HEALTHCHECK --interval=20s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:${PORT:-8000}/health || exit 1

CMD ["python", "run.py"]
