# GitHub Actions Blueprint

Suggested:
```text
.github/workflows/
├── ci.yml
├── security.yml
├── docker.yml
└── release.yml
```

`ci.yml`: dependencies, lint, type check, tests, frontend build.

`security.yml`: secret scanning, Bandit, dependency auditing and configuration checks.

`docker.yml`: build images, scan images, start containers, test health endpoints.

`release.yml`: version/release artifacts after the project is stable.

Keep workflows readable and do not hide failures.
