# Docker and Docker Compose Specification

## Goal
Make ARES-X reproducible on a normal student laptop.

Suggested services:
```text
aresx-frontend
aresx-backend
aresx-worker (only if actually required)
```

SQLite can remain a local volume rather than adding a database server.

## Requirements
- health checks
- non-root containers where practical
- no credentials inside images
- documented ports/volumes
- minimal images where practical
- container security scan

Use:
```text
docker compose up --build
```

Do not add containers merely to look advanced.
