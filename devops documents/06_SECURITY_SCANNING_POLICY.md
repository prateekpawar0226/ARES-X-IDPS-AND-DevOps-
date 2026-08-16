# DevSecOps Security Scanning Policy

## Secret scanning
Use Gitleaks or equivalent.

Detect:
- API keys
- passwords
- tokens
- private keys

## Code/dependency scanning
Use Bandit for Python security patterns and pip-audit for Python dependency vulnerabilities. Use the appropriate npm/package-manager audit for frontend dependencies.

## Container scanning
Use Trivy or equivalent.

## Suggested gate
```text
Critical → block
High → block when relevant/exploitable
Medium → report/review
Low → report
```

Do not blindly suppress findings. Every suppression needs a documented reason and review plan.
