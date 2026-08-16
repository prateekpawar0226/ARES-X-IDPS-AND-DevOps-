# ARES-X IDPS — Testing Strategy

## 1. Test pyramid

```text
        E2E
      /-----\
   Integration
  /-----------\
     Unit
/---------------\
```

## 2. Unit tests

Test:

- risk calculation;
- severity conversion;
- confidence calculation;
- event normalization;
- detection rules;
- MITRE mapping;
- feature extraction;
- authorization policies.

## 3. Integration tests

Test:

- API + database;
- ingestion + normalization;
- Suricata parser;
- Zeek parser;
- detection + persistence;
- WebSocket notifications.

## 4. Security tests

Test:

- SQL injection;
- XSS-safe output;
- broken access control;
- IDOR;
- invalid JWT;
- expired token;
- brute-force throttling;
- oversized upload;
- invalid PCAP;
- path traversal;
- malicious filename;
- malformed JSON;
- rate-limit behavior.

## 5. E2E tests

Critical user journey:

`login -> dashboard -> generate demo events -> alert -> alert detail -> incident -> resolve`

PCAP journey:

`login -> PCAP Lab -> upload -> process -> results -> alert -> incident`

## 6. Performance

Measure:

- API p50/p95 latency;
- events/sec;
- CPU;
- RAM;
- SQLite size;
- WebSocket delivery latency.

## 7. Quality gate

No release if:

- critical tests fail;
- authentication is broken;
- authorization bypass exists;
- uploaded files can execute;
- secrets are committed;
- major error paths crash the application.
