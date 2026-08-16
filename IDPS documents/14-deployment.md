# ARES-X IDPS — Deployment Guide

## 1. Development mode

Recommended local structure:

```text
Frontend: localhost:5173
Backend:  localhost:8000
SQLite:   local file
```

Suricata and Zeek are optional until their integration phase.

## 2. Lite Mode

Use:

- SQLite;
- local backend;
- local frontend;
- PCAP analysis;
- Safe Demo Mode;
- bounded retention.

## 3. Optional Docker mode

Docker Compose may package:

- frontend;
- backend;
- optional sensor services.

Do not make Docker mandatory if installation complexity hurts the final demo.

## 4. Environment variables

Example:

```text
APP_ENV=development
DATABASE_URL=sqlite:///./data/aresx.db
JWT_SECRET=<generated-secret>
ACCESS_TOKEN_MINUTES=15
MAX_PCAP_MB=50
LITE_MODE=true
```

Never commit actual secrets.

## 5. Backup

For a student demo, back up:

- source code;
- migrations;
- configuration templates;
- sanitized sample data;
- documentation.

Do not commit credentials or sensitive PCAPs.

## 6. Startup order

```text
database
  ↓
backend
  ↓
frontend
  ↓
optional sensors
```

## 7. Health checks

The UI must expose:

- API status;
- database status;
- Suricata status;
- Zeek status;
- disk usage;
- memory usage.

