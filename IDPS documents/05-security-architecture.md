# ARES-X IDPS — Security Architecture

## 1. Security objectives

Protect:

- user accounts;
- detection rules;
- event integrity;
- audit logs;
- uploaded PCAPs;
- API endpoints;
- application configuration;
- local database.

## 2. Authentication

Use:

- Argon2id password hashing;
- short-lived access tokens;
- refresh-token rotation where implemented;
- logout/revocation strategy;
- account lockout or throttling for repeated failures.

## 3. Authorization

Roles:

### ADMIN

Full administrative capabilities.

### ANALYST

Read events/alerts, investigate incidents, manage analyst workflow.

### VIEWER

Read-only dashboard and reports.

Authorization must be enforced on the server.

## 4. Input security

All external input must be:

- schema validated;
- length limited;
- type checked;
- normalized where necessary;
- rejected when malformed.

## 5. File upload security

PCAP upload must:

- enforce maximum size;
- allow only configured formats;
- use server-generated filenames;
- store outside executable/static directories;
- never execute uploaded files;
- process in a constrained subprocess;
- apply a timeout;
- clean temporary files;
- record analysis status.

## 6. API security

Implement:

- CORS allowlist;
- security headers;
- rate limiting;
- request size limits;
- authentication;
- authorization;
- safe error messages;
- structured logging.

## 7. Database security

- parameterized queries/ORM;
- no dynamic SQL from user input;
- restricted filesystem permissions;
- backups only where appropriate;
- integrity checks.

## 8. Logging

Security events include:

- login success/failure;
- privilege changes;
- rule changes;
- PCAP uploads;
- incident changes;
- configuration changes;
- authentication failures.

Never log:

- passwords;
- raw tokens;
- secret keys.

## 9. OWASP mapping

The implementation must explicitly review the OWASP Top 10:2025 categories:

A01 Broken Access Control  
A02 Security Misconfiguration  
A03 Software Supply Chain Failures  
A04 Cryptographic Failures  
A05 Injection  
A06 Insecure Design  
A07 Authentication Failures  
A08 Software or Data Integrity Failures  
A09 Security Logging & Alerting Failures  
A10 Mishandling of Exceptional Conditions

## 10. Secure defaults

- Debug disabled in production-like mode.
- Strong generated secret required.
- Localhost binding by default for development.
- Authentication enabled by default.
- Safe file handling enabled.
- Rate limiting enabled.
