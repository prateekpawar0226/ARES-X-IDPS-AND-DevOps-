# Database and Migration DevOps Plan

SQLite is the default local database.

Workflow:
```text
Model change → migration → test migration → CI migration test → controlled apply
```

Rules:
- never silently destroy data
- never auto-reset production-like data
- test migrations
- document breaking schema changes

CI should verify migrations from the initial schema to the current schema.
