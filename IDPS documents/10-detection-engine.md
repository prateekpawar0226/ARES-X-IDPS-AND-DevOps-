# ARES-X IDPS — Detection Engine

## 1. Purpose

The detection engine converts normalized network/security events into explainable detections.

## 2. Pipeline

```text
Input
  ↓
Validation
  ↓
Normalization
  ↓
Signature Detection
  ↓
Behavior Detection
  ↓
Anomaly Detection
  ↓
Enrichment
  ↓
Correlation
  ↓
Risk
  ↓
MITRE Mapping
  ↓
Alert
```

## 3. Signature detector

Consumes Suricata-style alerts and local rules.

Output:

- detection name;
- severity;
- rule identifier;
- evidence;
- confidence.

## 4. Behavioral detector

Baseline rules:

### Port scanning

Trigger when one source contacts an unusual number of destination ports within a configurable time window.

### Connection burst

Trigger when a source creates an abnormal number of connections.

### Authentication failure burst

Trigger on repeated failed authentication events.

### DNS frequency anomaly

Trigger when DNS request volume exceeds a configured threshold.

### Unusual destination

Trigger when a host suddenly contacts a previously rare destination category in the demo dataset.

## 5. Anomaly detector

ML produces an anomaly score.

ML output must be treated as evidence, not proof.

## 6. Detection result

```json
{
  "detection_type": "PORT_SCAN",
  "severity": "HIGH",
  "confidence": 0.92,
  "evidence": [],
  "source": "behavioral"
}
```

## 7. Explainability

Every detection must provide a human-readable reason.

Example:

`Source contacted 37 distinct destination ports within 8 seconds, exceeding the configured threshold of 20.`

## 8. Safety

Rules operate on observed/synthetic data. The engine must not contain offensive payload generation or automated attacks against external targets.
