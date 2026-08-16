# ARES-X DevSecOps Architecture

```text
Developer
  ↓
GitHub
  ↓
GitHub Actions
  ├─ Lint
  ├─ Tests
  ├─ Security checks
  ├─ Build
  └─ Container scan
       ↓
   Controlled deployment
       ↓
     ARES-X
       ↓
 Health + Logs + Metrics
```

## Runtime
```text
Browser → React/TypeScript → FastAPI → SQLite
                              ├→ Detection
                              ├→ ML
                              ├→ Dataset
                              └→ PCAP
```

Frontend never directly accesses the database. Backend authorization remains authoritative even if the UI hides controls.
