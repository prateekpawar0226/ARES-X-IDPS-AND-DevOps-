# ARES-X IDPS — Project Constitution

**Project:** ARES-X IDPS  
**Full Name:** Adaptive Real-Time Enterprise Security & Intrusion Defense Platform  
**Version:** 1.0  
**Status:** Authoritative project constitution

## 1. Mission

ARES-X is a resource-efficient, local-first Intrusion Detection and Prevention System (IDPS) designed for a final-year cybersecurity project. It combines network telemetry, signature detection, behavioral detection, lightweight anomaly detection, alert correlation, risk scoring, MITRE ATT&CK mapping, incident management, and a professional SOC-style web interface.

## 2. Non-negotiable principles

1. Security before convenience.
2. Local-first and privacy-preserving by default.
3. Free/open-source components wherever practical.
4. No mandatory paid API, cloud account, GPU, or SaaS dependency.
5. The system must run within student-laptop limits.
6. Every security-sensitive feature must be testable.
7. Never hard-code secrets.
8. Never execute uploaded files or untrusted content.
9. Never attack external systems.
10. Demonstrations must use owned/authorized lab systems, PCAPs, or synthetic events.
11. Detection must be explainable.
12. ML supplements deterministic detection; it does not blindly replace it.
13. Preserve backward compatibility unless a migration is explicitly designed.
14. Do not add dependencies without justification.
15. Do not claim a feature works unless it has been tested.

## 3. Resource budget

Target baseline:

- 4 CPU cores
- 8 GB RAM minimum
- 10 GB free disk for the application
- SSD recommended

Preferred:

- 16 GB RAM
- 6–8 CPU cores

The application must support a Lite Mode that disables resource-heavy capabilities.

## 4. Security boundary

The system is defensive and educational. Live IPS functionality must only be enabled on networks where the operator has explicit authorization. Safe Demo Mode and PCAP Lab Mode are the default demonstration mechanisms.

## 5. Definition of done

A feature is complete only when:

- implementation exists;
- relevant unit/integration tests exist;
- error paths are handled;
- security-sensitive inputs are validated;
- documentation is updated;
- lint/type checks pass where applicable;
- the feature is manually smoke-tested.

## 6. Architecture rule

The major boundaries are:

`Frontend -> API -> Domain Services -> Detection Pipeline -> Persistence`

External engines such as Suricata and Zeek must be integrated through explicit adapters rather than tightly coupling their output formats to the rest of the application.

## 7. Technology rule

Primary stack:

- Frontend: React + TypeScript + Vite + Tailwind CSS
- Backend: Python + FastAPI
- Database: SQLite + SQLAlchemy
- IDS/IPS: Suricata
- Network telemetry: Zeek
- ML: scikit-learn
- Data processing: pandas
- Authentication: JWT + Argon2id
- Tests: Pytest + Playwright
- Optional packaging: Docker Compose

## 8. Prohibited shortcuts

Do not:

- put all logic in one file;
- store passwords in plaintext;
- trust client-side authorization;
- accept arbitrary filesystem paths from users;
- execute uploaded PCAPs or scripts;
- expose internal exception traces in production responses;
- silently swallow detection failures;
- use an LLM as the authoritative security detector;
- introduce Kubernetes, Kafka, Elasticsearch/OpenSearch, or GPU ML in the baseline build.

## 9. Reference standards

The application security baseline follows OWASP Top 10:2025. Network detection is designed around Suricata and Zeek. Threat mapping uses MITRE ATT&CK Enterprise.

## 10. Change control

Any architectural change must document:

- reason;
- alternatives considered;
- resource impact;
- security impact;
- migration impact;
- tests required.

