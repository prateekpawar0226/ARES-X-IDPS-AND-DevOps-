# ARES-X IDPS — Software Requirements Specification

## 1. System scope

The system consists of:

1. Web frontend.
2. REST/WebSocket backend.
3. Detection pipeline.
4. Suricata adapter.
5. Zeek adapter.
6. PCAP processing service.
7. ML anomaly service.
8. Correlation engine.
9. Risk engine.
10. MITRE mapping service.
11. Persistence layer.
12. Authentication and authorization.
13. Audit subsystem.

## 2. Interfaces

### Frontend -> Backend

JSON over HTTPS in production-like mode.

### Backend -> Frontend

REST for request/response operations and WebSocket for live events.

### Suricata -> Backend

EVE JSON or another explicitly configured machine-readable output.

### Zeek -> Backend

Structured log ingestion through an adapter.

## 3. Event lifecycle

`raw event -> validation -> normalization -> enrichment -> detection -> scoring -> correlation -> persistence -> notification`

## 4. Error handling

Errors must be categorized:

- validation;
- authentication;
- authorization;
- external-engine;
- database;
- processing;
- unexpected.

Unexpected errors must be logged internally with correlation IDs while returning safe generic messages.

## 5. Configuration

Configuration shall be environment-driven.

No secrets shall be committed.

Example configuration categories:

- database URL;
- JWT secret;
- token lifetime;
- upload size;
- event retention;
- Suricata executable/config path;
- Zeek executable/config path;
- Lite Mode;
- rate limits.

## 6. Data retention

Default demo retention should be limited to avoid unbounded disk growth.

Suggested defaults:

- events: 7 days;
- alerts/incidents: 30 days;
- audit logs: 90 days;
- uploaded PCAPs: delete after analysis unless explicitly retained.

## 7. Availability

If Suricata or Zeek is unavailable, the web application must remain usable and report degraded sensor health.

## 8. Compatibility

The baseline must work without Docker where practical. Docker Compose may provide an optional reproducible environment.
