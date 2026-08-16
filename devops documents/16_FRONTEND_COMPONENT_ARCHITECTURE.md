# Frontend Component Architecture

Suggested:
```text
src/
├── app/
├── components/
│   ├── layout/
│   ├── navigation/
│   ├── security/
│   ├── charts/
│   ├── tables/
│   ├── 3d/
│   └── common/
├── pages/
├── features/
│   ├── alerts/
│   ├── incidents/
│   ├── events/
│   ├── datasets/
│   ├── pcap/
│   ├── analytics/
│   └── system-health/
├── services/
├── hooks/
└── types/
```

Pages orchestrate features. Components remain reusable. Backend remains the authority for security decisions.
