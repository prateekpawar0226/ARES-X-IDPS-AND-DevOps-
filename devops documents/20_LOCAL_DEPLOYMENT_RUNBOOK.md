# Local Deployment Runbook

## Goal
A beginner should be able to start ARES-X from the repository documentation.

## Required tooling
- Git
- Docker Desktop or Docker Engine + Compose
- Node.js/Python only if using native development

## Workflow
```text
clone → configure → install/build → migrate → start → health check → open dashboard
```

Verify:
- health
- readiness
- login
- dashboard
- built-in benchmark
- PCAP workflow if supported

Document port conflicts, Docker failures, migration failures, sensor failures and frontend build problems.

Development reset procedures must be explicitly marked destructive.
