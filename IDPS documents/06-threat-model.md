# ARES-X IDPS — Threat Model

## 1. Assets

| Asset | Impact |
|---|---|
| User credentials | Critical |
| JWT/refresh tokens | Critical |
| Detection rules | High |
| Security events | High |
| Alerts/incidents | High |
| PCAP files | High |
| Audit logs | High |
| Configuration secrets | Critical |
| Database | Critical |

## 2. Threat actors

- Unauthenticated attacker
- Malicious authenticated user
- Compromised analyst account
- Malicious PCAP uploader
- Malicious API client
- Local attacker with filesystem access
- Dependency/supply-chain attacker

## 3. Key threats

### T-01 Broken authorization

Mitigation: server-side RBAC and object-level authorization.

### T-02 Credential attacks

Mitigation: Argon2id, throttling, secure sessions, audit logs.

### T-03 Malicious PCAP

Mitigation: size limits, isolated processing, timeouts, no execution, temporary storage.

### T-04 Injection

Mitigation: Pydantic validation, parameterized queries, output encoding.

### T-05 Supply-chain compromise

Mitigation: pinned dependencies, lock files, review upgrades, dependency auditing.

### T-06 Log tampering

Mitigation: append-oriented audit design, restricted access, integrity metadata where practical.

### T-07 Resource exhaustion

Mitigation: upload limits, rate limiting, bounded queues, event retention.

### T-08 Sensor failure

Mitigation: health checks, degraded mode, explicit sensor status.

## 4. Trust boundaries

1. Browser -> API
2. API -> filesystem
3. API -> database
4. API -> Suricata
5. API -> Zeek
6. Processing worker -> untrusted PCAP
7. External event -> normalization layer

## 5. Security review rule

Every new feature must identify:

- input;
- trust boundary;
- attacker capability;
- impact;
- mitigation;
- test.
