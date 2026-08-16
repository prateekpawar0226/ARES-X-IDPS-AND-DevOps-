# ARES-X IDPS — System Architecture

## 1. High-level architecture

```text
                  ┌──────────────────────┐
                  │ React + TypeScript UI│
                  └──────────┬───────────┘
                             │ REST/WebSocket
                  ┌──────────▼───────────┐
                  │ FastAPI Application   │
                  ├──────────────────────┤
                  │ Auth / RBAC           │
                  │ API Routers           │
                  │ Services              │
                  │ Audit                 │
                  └──────────┬───────────┘
                             │
             ┌───────────────┼────────────────┐
             │               │                │
      ┌──────▼──────┐ ┌──────▼──────┐ ┌──────▼──────┐
      │  Suricata   │ │    Zeek     │ │ PCAP/Demo   │
      │   Adapter   │ │   Adapter   │ │  Ingestion  │
      └──────┬──────┘ └──────┬──────┘ └──────┬──────┘
             └───────────────┼────────────────┘
                             ▼
                  ┌─────────────────────┐
                  │ Normalization Layer │
                  └──────────┬──────────┘
                             ▼
                  ┌─────────────────────┐
                  │ Detection Pipeline  │
                  ├─────────────────────┤
                  │ Signature            │
                  │ Behavioral           │
                  │ ML anomaly           │
                  └──────────┬──────────┘
                             ▼
                  ┌─────────────────────┐
                  │ Correlation Engine  │
                  └──────────┬──────────┘
                             ▼
                  ┌─────────────────────┐
                  │ Risk + MITRE        │
                  └──────────┬──────────┘
                             ▼
                  ┌─────────────────────┐
                  │ SQLite Persistence  │
                  └─────────────────────┘
```

## 2. Architectural principles

- Hexagonal/adapter-friendly boundaries.
- Domain logic independent of external engine formats.
- Database access through repositories.
- API layer should not contain detection algorithms.
- Detection engine should be independently testable.

## 3. Backend module proposal

```text
backend/
  app/
    api/
    core/
    models/
    schemas/
    repositories/
    services/
    detection/
    integrations/
    websocket/
    security/
    tests/
```

## 4. Frontend module proposal

```text
frontend/
  src/
    app/
    components/
    features/
      dashboard/
      alerts/
      incidents/
      events/
      pcap/
      mitre/
      rules/
      settings/
    hooks/
    services/
    types/
```

## 5. Processing guarantees

Each event should have:

- unique event ID;
- ingestion timestamp;
- source;
- schema version;
- processing status.

Duplicate events should be safely identifiable where possible.

## 6. Degraded mode

If an external engine is offline:

- mark sensor degraded;
- continue API/UI;
- preserve existing events;
- provide clear health information.

