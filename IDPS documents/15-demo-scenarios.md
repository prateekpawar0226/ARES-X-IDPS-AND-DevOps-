# ARES-X IDPS — Demonstration Scenarios

## Scenario 1 — Safe synthetic port scan

Generate synthetic events representing one source contacting many destination ports.

Expected:

- behavioral detection;
- HIGH severity;
- risk score;
- MITRE mapping;
- alert;
- incident correlation if other evidence exists.

## Scenario 2 — Authentication failure burst

Generate repeated failed authentication events.

Expected:

- threshold detection;
- alert;
- confidence;
- evidence;
- MITRE mapping where configured.

## Scenario 3 — PCAP analysis

Use an authorized sample PCAP.

Flow:

`upload -> validation -> processing -> normalization -> detection -> results`

## Scenario 4 — Correlated incident

Generate:

1. port scan;
2. repeated authentication failures;
3. suspicious DNS behavior.

Expected:

`three alerts -> one correlated incident`

## Scenario 5 — Sensor failure

Stop or disable a sensor.

Expected:

- sensor becomes DEGRADED;
- dashboard continues working;
- existing events remain available.

## Scenario 6 — Security rejection

Attempt:

- oversized upload;
- invalid file;
- unauthorized endpoint;
- invalid token.

Expected:

- safe rejection;
- audit event where appropriate;
- no crash.

## Presentation sequence

1. Explain architecture.
2. Login.
3. Show clean dashboard.
4. Start Safe Demo Mode.
5. Show live detection.
6. Open alert.
7. Explain evidence.
8. Open MITRE mapping.
9. Show incident correlation.
10. Upload PCAP.
11. Show system health.
12. Show audit log.
13. Show automated test results.
