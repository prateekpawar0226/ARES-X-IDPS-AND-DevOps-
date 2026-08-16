# ARES-X IDPS — ML Anomaly Engine

## 1. Objective

Detect unusual network behavior using lightweight unsupervised ML suitable for a laptop.

## 2. Baseline model

Isolation Forest.

Reason:

- unsupervised;
- lightweight;
- suitable for numerical feature vectors;
- easy to explain as an anomaly detector.

## 3. Features

Suggested features:

- connection count;
- unique destination ports;
- unique destinations;
- bytes sent;
- bytes received;
- connection duration;
- packets;
- packet rate;
- DNS request frequency;
- failed connection count.

## 4. Processing

```text
Events
 ↓
Feature extraction
 ↓
Validation
 ↓
Scaling where required
 ↓
Isolation Forest
 ↓
Anomaly score
 ↓
Threshold
 ↓
Detection evidence
```

## 5. Model storage

The model may be saved locally with a version identifier.

Never load untrusted serialized model files.

## 6. Training

Training data must be:

- local;
- authorized;
- synthetic or public/legally usable datasets;
- versioned.

## 7. Resource constraints

Training should be bounded by:

- maximum samples;
- maximum features;
- configurable CPU use;
- no GPU requirement.

## 8. Evaluation

Track:

- precision;
- recall when labeled data exists;
- false positive rate;
- processing time;
- memory usage.

## 9. Explainability

The UI should say:

`Anomaly score is high because the observed feature vector differs significantly from the learned baseline.`

It should not say:

`AI proves this machine is compromised.`
