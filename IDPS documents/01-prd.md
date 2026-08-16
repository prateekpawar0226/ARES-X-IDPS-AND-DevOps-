# ARES-X IDPS — Product Requirements Document

## 1. Product summary

ARES-X is a local-first IDPS/SOC demonstration platform that ingests network security events, detects suspicious activity, correlates evidence, calculates risk, maps detections to MITRE ATT&CK, and presents the results through a high-tech analyst dashboard.

## 2. Goals

### Primary goals

- Detect known suspicious network activity.
- Detect behavioral anomalies.
- Analyze PCAP files.
- Integrate Suricata alerts.
- Integrate Zeek telemetry.
- Correlate related alerts into incidents.
- Assign explainable risk scores.
- Map supported detections to MITRE ATT&CK.
- Provide real-time dashboard updates.
- Provide secure authentication and audit logging.
- Remain usable on a student laptop.

### Non-goals

- Replacing commercial EDR/SIEM platforms.
- Full enterprise-scale distributed ingestion.
- Autonomous offensive security.
- Attacking third-party infrastructure.
- Training large deep-learning models locally.

## 3. Personas

### Student analyst

Needs a safe way to demonstrate detection and investigation.

### Security analyst

Needs alerts, evidence, filtering, correlation, and incident workflows.

### Administrator

Needs users, roles, rules, configuration, health information, and audit logs.

## 4. Functional requirements

### FR-001 Authentication

The system shall support secure login, logout, token refresh, password hashing, session expiry, and role-based authorization.

### FR-002 Dashboard

The dashboard shall display:

- active alerts;
- severity distribution;
- event volume;
- suspicious sources;
- top detections;
- incident status;
- system health;
- recent events.

### FR-003 Event ingestion

The backend shall accept normalized security events from:

- Suricata;
- Zeek;
- PCAP processing;
- Safe Demo Mode.

### FR-004 Detection

The detection pipeline shall support:

- signature detection;
- threshold/behavior detection;
- anomaly scoring.

### FR-005 Alerting

Each alert shall include:

- ID;
- timestamp;
- source/destination;
- protocol;
- detection method;
- severity;
- confidence;
- risk;
- evidence;
- MITRE mapping when available;
- status.

### FR-006 Correlation

The system shall group related alerts into incidents using configurable correlation rules.

### FR-007 Risk scoring

Risk shall be normalized to 0–100 and calculated deterministically from severity, confidence, frequency, asset criticality, and correlation.

### FR-008 MITRE ATT&CK

Supported detections shall reference ATT&CK technique IDs and tactics.

### FR-009 PCAP Lab

Users shall be able to upload an authorized PCAP within configured size limits and analyze it in an isolated processing workflow.

### FR-010 Safe Demo Mode

The system shall generate synthetic security events for demonstrations without attacking real systems.

### FR-011 Incident management

Incidents shall support:

- NEW;
- INVESTIGATING;
- CONTAINED;
- RESOLVED;
- FALSE_POSITIVE.

### FR-012 Audit

Security-sensitive administrative actions shall be recorded in an append-only audit log.

## 5. Non-functional requirements

### Security

- OWASP Top 10:2025-aware design.
- Server-side authorization.
- Strict validation.
- Secure password hashing.
- Secure cookies/tokens where applicable.
- Rate limiting.
- Security headers.
- Safe file handling.

### Performance

For Lite Mode:

- application should remain responsive on 8 GB RAM;
- API p95 latency target under 500 ms for normal dashboard queries;
- event processing must be bounded and backpressure-aware.

### Reliability

A malformed external event must not crash the ingestion service.

### Maintainability

Backend modules shall have clear boundaries and typed models.

### Usability

A first-time user should understand the dashboard without reading the source code.

## 6. Success criteria

The final demonstration must successfully show:

1. login;
2. dashboard;
3. event ingestion;
4. detection;
5. alert creation;
6. risk calculation;
7. MITRE mapping;
8. incident creation;
9. PCAP analysis;
10. real-time UI update;
11. audit log;
12. security test results.
