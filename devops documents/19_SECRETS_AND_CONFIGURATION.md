# Secrets and Configuration Management

Never commit:
- API keys
- passwords
- private keys
- session secrets
- deployment credentials

Provide `.env.example` with placeholders only.

Local secrets belong in an ignored environment file or equivalent local mechanism.

CI secrets belong in GitHub Actions secrets.

Never hard-code credentials in application code.
