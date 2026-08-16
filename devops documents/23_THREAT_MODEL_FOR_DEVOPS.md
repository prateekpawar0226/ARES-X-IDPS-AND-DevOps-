# ARES-X DevSecOps Threat Model

## Assets
- source code
- credentials
- CI/CD tokens
- container images
- security data
- database
- user accounts
- deployment environment

## Threats
- leaked secrets
- malicious dependency
- compromised CI runner
- vulnerable container
- unauthorized deployment
- insecure configuration
- broken access control
- artifact tampering

## Controls
```text
Secret scanning
Dependency scanning
Container scanning
RBAC
Protected branches
CI gates
Audit logs
Least privilege
Versioned artifacts
```

This is a student-project threat model, not a claim of enterprise-scale supply-chain security.
