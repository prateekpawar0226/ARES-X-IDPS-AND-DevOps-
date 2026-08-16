# CI/CD Pipeline Specification

## Pull request
```text
Lint → Unit Tests → Security Checks → Build
```

## Main branch
```text
Lint
 ↓
All Tests
 ↓
Security Scans
 ↓
Build
 ↓
Container Scan
 ↓
Smoke Tests
 ↓
Artifacts
```

## Checks
- Python lint/format
- TypeScript type check
- backend tests
- frontend tests
- integration tests
- secret scan
- dependency scan
- container scan
- startup/health checks

Never deploy an artifact that fails a configured blocking security gate.
