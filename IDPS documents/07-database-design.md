# ARES-X IDPS — Database Design

## 1. Core tables

### users

- id
- username
- password_hash
- role
- is_active
- created_at
- updated_at

### sessions

- id
- user_id
- token_hash or revocation identifier
- expires_at
- created_at
- revoked_at

### events

- id
- event_time
- ingestion_time
- source
- event_type
- source_ip
- destination_ip
- source_port
- destination_port
- protocol
- payload_metadata
- schema_version

### alerts

- id
- event_id
- title
- severity
- confidence
- risk_score
- detection_method
- rule_id
- mitre_technique_id
- status
- created_at

### incidents

- id
- title
- description
- severity
- risk_score
- status
- created_at
- updated_at
- assigned_to

### incident_alerts

- incident_id
- alert_id

### evidence

- id
- alert_id or incident_id
- evidence_type
- content
- created_at

### detection_rules

- id
- name
- description
- source
- expression
- severity
- enabled
- version
- created_at

### mitre_techniques

- technique_id
- name
- tactic
- description
- version

### anomaly_scores

- id
- event_id
- model
- score
- threshold
- created_at

### audit_logs

- id
- actor_user_id
- action
- target_type
- target_id
- metadata
- timestamp
- request_id

### system_metrics

- id
- timestamp
- cpu_percent
- memory_percent
- disk_percent
- events_per_second

## 2. Indexes

Recommended indexes:

- events(event_time)
- events(source_ip)
- events(destination_ip)
- alerts(created_at)
- alerts(severity)
- alerts(status)
- incidents(status)
- audit_logs(timestamp)

## 3. Retention

Retention must be configurable and bounded.

## 4. Migration

Use Alembic migrations rather than destructive schema changes.
