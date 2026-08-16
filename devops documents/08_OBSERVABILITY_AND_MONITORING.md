# Observability and Monitoring

## Three pillars
- Logs: what happened?
- Metrics: how much/how often?
- Traces: where did time go?

For the laptop build, prioritize logs and basic metrics.

## System Health
Show:
```text
API
Database
Detection Engine
ML Engine
WebSocket
Storage
```

Also track CPU, RAM, disk, API latency, error rate, events processed and alerts generated.

Prometheus/Grafana can be optional later; they must not be required for the laptop demo.
