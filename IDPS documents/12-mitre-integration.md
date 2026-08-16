# ARES-X IDPS — MITRE ATT&CK Integration

## 1. Purpose

Map supported detections to MITRE ATT&CK Enterprise techniques and tactics.

MITRE ATT&CK is used as a classification and investigation aid, not as proof that an attack occurred.

## 2. Data model

Each technique should include:

- technique ID;
- name;
- tactic;
- description;
- source/version.

## 3. Example mappings

### T1046 — Network Service Scanning

Possible ARES-X detection:

`PORT_SCAN`

### T1110 — Brute Force

Possible ARES-X detection:

`AUTH_FAILURE_BURST`

### T1071.004 — DNS

Possible ARES-X detection:

`SUSPICIOUS_DNS_ACTIVITY`

Mappings must be reviewed against the current ATT&CK dataset before release.

## 4. UI

Technique detail should display:

- ID;
- name;
- tactic;
- linked alerts;
- incidents;
- evidence;
- detection rationale.

## 5. Versioning

Record the ATT&CK dataset version used by the application.

## 6. Data source

Use the official MITRE ATT&CK data/resources and document the version in the repository.
