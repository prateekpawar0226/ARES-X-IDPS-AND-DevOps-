# ARES-X IDPS — Technology Stack

## Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Recharts
- Lucide React
- React Router
- TanStack Query

## Backend

- Python 3.x
- FastAPI
- Uvicorn
- Pydantic
- SQLAlchemy
- Alembic
- PyJWT or an equivalent maintained JWT library
- Argon2id via a maintained password hashing library

## Security engines

### Suricata

Primary signature-based IDS/IPS engine.

### Zeek

Network security monitoring and structured network telemetry.

## ML

- scikit-learn
- pandas
- numpy

Baseline algorithm:

- Isolation Forest

Optional:

- Local Outlier Factor
- One-Class SVM

## Database

SQLite for Lite Mode.

PostgreSQL is a future migration target, not a baseline requirement.

## Testing

- Pytest
- HTTPX
- Playwright
- Ruff
- MyPy where practical

## DevOps

- Git
- GitHub
- optional Docker Compose

## Explicitly excluded from baseline

- Kubernetes
- Kafka
- Elasticsearch/OpenSearch
- Redis cluster
- GPU deep learning
- mandatory cloud services
- paid threat-intelligence APIs

## Selection rationale

The stack is intentionally boring, mature, modular, free, and suitable for a student laptop.
