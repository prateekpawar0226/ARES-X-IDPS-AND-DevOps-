# ARES-X IDPS — API Specification

Base path:

`/api`

## Authentication

```text
POST /auth/login
POST /auth/refresh
POST /auth/logout
GET  /auth/me
```

## Dashboard

```text
GET /dashboard/summary
GET /dashboard/timeline
GET /dashboard/top-threats
```

## Events

```text
GET /events
GET /events/{id}
```

Query parameters:

- page
- page_size
- severity
- source_ip
- destination_ip
- event_type
- start
- end

## Alerts

```text
GET   /alerts
GET   /alerts/{id}
PATCH /alerts/{id}
```

## Incidents

```text
GET   /incidents
GET   /incidents/{id}
POST  /incidents
PATCH /incidents/{id}
```

## PCAP

```text
POST /pcap/upload
GET  /pcap/{id}
GET  /pcap/{id}/results
```

## Detection rules

```text
GET   /rules
POST  /rules
GET   /rules/{id}
PATCH /rules/{id}
```

## MITRE

```text
GET /mitre/techniques
GET /mitre/techniques/{id}
```

## Health

```text
GET /health
GET /health/sensors
```

## Audit

```text
GET /audit
```

## WebSockets

```text
/ws/events
/ws/alerts
/ws/system
```

## API requirements

- consistent JSON error format;
- request IDs;
- authentication where required;
- role checks;
- pagination;
- rate limiting;
- validation;
- no internal stack traces in client responses.
