# Premium Page UX Specification

## Login
Dark animated grid, optional lightweight 3D core, clean authentication form.

## Dashboard
Show:
- system health
- active incidents
- risk summary
- threat trends
- active alerts
- incident timeline
- sensor status

## Alerts
Prioritize severity, timestamp, source, risk and detection source. Filters should update without unnecessary full reloads.

## Incident
Use:
```text
Summary
Timeline
Evidence
Related Alerts
Entities
MITRE Mapping
Risk
Response
Audit History
```

## Dataset Lab
```text
Select → Validate → Configure → Run → Evaluate → Report
```

## PCAP Lab
```text
Select → Validate → Sensors → Process → Review
```

## Errors
Explain what failed, likely cause and next action. Never expose stack traces to normal users.
