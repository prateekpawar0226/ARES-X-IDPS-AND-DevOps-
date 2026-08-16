# ARES-X IDPS — UI/UX Specification

## 1. Design language

ARES-X should feel like a modern security operations product, not a generic college dashboard.

Visual direction:

- near-black background;
- restrained cyan/green security accents;
- red/orange severity indicators;
- subtle grid/scanline texture;
- glass-like panels used sparingly;
- compact typography;
- clear information hierarchy;
- animations only when they improve situational awareness.

Avoid excessive Matrix-style effects.

## 2. Navigation

```text
Dashboard
Live Monitor
Alerts
Incidents
Events
Network
MITRE ATT&CK
PCAP Lab
Detection Rules
Anomaly Engine
System Health
Audit Log
Settings
```

## 3. Dashboard

Top row:

- system status;
- critical alerts;
- high alerts;
- events;
- active incidents.

Middle:

- event timeline;
- severity distribution;
- top source IPs;
- top detections.

Bottom:

- live event feed;
- sensor health.

## 4. Alert detail

Show:

- title;
- severity;
- risk;
- confidence;
- timeline;
- source/destination;
- evidence;
- detection explanation;
- MITRE mapping;
- related alerts;
- incident;
- recommended analyst actions.

## 5. Accessibility

- keyboard navigation;
- sufficient contrast;
- meaningful labels;
- no color-only meaning;
- reduced-motion support.

## 6. Responsive behavior

Desktop is the primary target. Tablet/mobile should remain usable for dashboard viewing.

## 7. Real-time behavior

Critical alerts should visually update without page refresh, but animation must not hide or replace textual alert information.
