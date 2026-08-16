# Git and GitHub Workflow

## Branches
Keep it simple:
```text
main
feature/*
```

## Commit examples
```text
feat: add incident timeline
fix: correct severity mapping
test: add authentication tests
security: tighten API validation
ci: add container scanning
ui: improve dashboard transitions
```

## Pull request checklist
- tests pass
- lint/type checks pass
- security scans pass
- no secrets
- documentation updated
- UI/accessibility checked

Protect `main` and require CI checks where practical.
