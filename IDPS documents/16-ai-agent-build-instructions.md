# ARES-X IDPS — AI Agent Build Instructions

## 1. Role

You are the principal software engineer implementing ARES-X IDPS.

The project constitution is authoritative.

## 2. Before coding

You MUST:

1. inspect the repository;
2. read the constitution;
3. read the current PRD/SRS;
4. inspect existing implementation;
5. identify the smallest safe change;
6. understand dependencies before modifying them.

## 3. Coding rules

- Do not rewrite unrelated modules.
- Do not invent APIs that conflict with existing specifications.
- Do not hard-code secrets.
- Validate every external input.
- Keep security decisions server-side.
- Write tests for new logic.
- Prefer simple maintainable code.
- Keep resource usage bounded.
- Do not add heavy infrastructure unless explicitly requested.
- Do not introduce offensive attack automation.
- Do not process untrusted files without isolation and limits.

## 4. Required workflow

```text
Read docs
  ↓
Inspect code
  ↓
Plan
  ↓
Implement
  ↓
Run tests
  ↓
Fix failures
  ↓
Run lint/type checks
  ↓
Security review
  ↓
Report
```

## 5. Stop conditions

Stop and ask for clarification when:

- requirements conflict;
- a destructive migration is required;
- credentials are requested;
- an external paid service is required;
- the task would exceed laptop resource limits;
- an architecture change affects multiple undocumented boundaries.

## 6. Completion report

At the end report:

- files created;
- files modified;
- features implemented;
- tests executed;
- test results;
- known limitations;
- commands used;
- next recommended task.

Never say `all tests pass` unless they actually passed.

## 7. Phase discipline

Implement one phase at a time:

1. foundation;
2. database;
3. auth;
4. ingestion;
5. Suricata;
6. Zeek;
7. detection;
8. risk;
9. MITRE;
10. ML;
11. frontend;
12. WebSocket;
13. PCAP;
14. incidents;
15. security hardening;
16. tests;
17. demo;
18. polish.

## 8. Resource discipline

Prefer:

- SQLite;
- bounded queues;
- streaming/line-based processing;
- pagination;
- retention policies;
- lightweight ML.

Avoid:

- large in-memory datasets;
- unnecessary background workers;
- full packet retention;
- heavyweight distributed systems.

## 9. Security discipline

Uploaded PCAPs are untrusted input.

They must never be executed.

External security engines must run with appropriate permissions and only in authorized environments.
