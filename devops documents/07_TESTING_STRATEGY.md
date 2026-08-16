# ARES-X Testing Strategy

## Layers
```text
E2E
Integration
Unit
```

## Unit
Test:
- risk scoring
- normalization
- correlation
- severity
- feature extraction
- authentication/authorization

## Integration
Test:
- API → service → database
- alert creation/retrieval
- incident updates
- authentication
- role enforcement

## E2E
Critical flows:
1. login
2. dashboard
3. alert details
4. incident details
5. dataset benchmark
6. core navigation

## Security tests
Include invalid authentication, authorization failures, malformed inputs and access-control cases.

## Performance
Measure dashboard render time, API latency, large-table rendering and dataset processing time.
