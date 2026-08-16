# Backend DevOps Hooks

Provide:
```text
GET /health
GET /ready
GET /version
```

Health should be lightweight. Readiness should check required dependencies.

Version can expose safe build/commit metadata, but never secrets.

Use structured logs with timestamp, level, component, event type and correlation/request ID where appropriate.

Never log passwords, tokens or secrets.
