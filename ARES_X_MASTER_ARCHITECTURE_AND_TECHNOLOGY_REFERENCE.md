# ARES-X IDPS & DevSecOps Platform — Master Technical Reference

---

## 1. Executive Summary

**ARES-X IDPS** is an enterprise-grade, lightweight Intrusion Detection and Prevention System (IDPS) coupled with a fully automated **DevSecOps & Cloud Engineering Platform**. 

Designed to operate seamlessly both in enterprise multi-container environments and on resource-constrained hardware (e.g., student laptops with $\le 512\text{ MB}$ RAM budget), ARES-X unifies **Real-Time Threat Telemetry**, **Unsupervised ML Anomaly Detection**, **MITRE ATT&CK Matrix Correlation**, **Multi-Format Forensic Dataset Ingestion**, and **Automated 7-Stage CI/CD Quality Gates** into a single cohesive, high-performance web application.

---

## 2. Master System Architecture & Data Flow

```mermaid
flowchart TB
    subgraph INGESTION["1. Telemetry Ingestion Layer"]
        PCAP["Binary PCAP/PCAPNG Uploads"]
        CSV["Custom CSV/JSON/Syslog Ingestion"]
        BENCH["5 Benchmark Datasets (CIC-IDS, APT29, NSL-KDD)"]
        LIVE["Synthetic & Snort/Zeek Adapters"]
    end

    subgraph DETECTION["2. Core IDPS Analysis Engine"]
        SIG["Signature & Rule Matcher (Suricata-Style)"]
        BEH["Behavioral Port-Scan & Brute-Force Detector"]
        ML["ML Anomaly Engine (Isolation Forest / Outlier Z-Score)"]
        MITRE["MITRE ATT&CK TTP Mapper (T1046, T1110, T1071, T1190)"]
    end

    subgraph CORRELATION["3. Incident Correlation & Database"]
        CORR["Multi-Stage Alert Correlator"]
        DB[(SQLite WAL Mode / aresx.db)]
        AUDIT["Immutable Audit Trail"]
    end

    subgraph SOC_UI["4. Next-Gen Cyber SOC Frontend"]
        MAP["Real-Time Global Attack Map (2D/3D Canvas)"]
        RADAR["Tactical Live Threat Radar"]
        ANOMALY["AI Behavioral Feature Inspector"]
        PCAP_HUB["Dataset Forensics & Ingestion Hub"]
    end

    subgraph DEVOPS_HUB["5. DevSecOps & Cloud Engineering Hub"]
        CI_CD["7-Stage Quality Gates (Pytest, TypeCheck, SAST)"]
        LEAKS["Gitleaks Secret Scan & Bandit AST"]
        DOCKER["Docker Compose Microservice Topology"]
        SBOM["Software Bill of Materials & CVE Audit"]
    end

    INGESTION --> DETECTION
    DETECTION --> CORRELATION
    CORRELATION --> SOC_UI
    CORRELATION --> DEVOPS_HUB
```

---

## 3. Technology Stack Breakdown

| Tier | Technology | Version | Purpose & Architectural Justification |
| :--- | :--- | :--- | :--- |
| **Backend Core** | **Python / FastAPI** | `3.11 / 0.110.0` | Asynchronous, lightning-fast REST API gateway with automatic OpenAPI documentation. |
| **Server Engine** | **Uvicorn (ASGI)** | `0.28.0` | Ultra-low latency asynchronous web server handling WebSocket telemetry streams. |
| **Database ORM** | **SQLAlchemy** | `2.0.28` | Type-safe ORM using SQLite in `PRAGMA journal_mode=WAL` for concurrent reads & writes. |
| **Machine Learning** | **scikit-learn / NumPy** | `1.4.1` | Unsupervised `IsolationForest` anomaly detector with pure-Python zero-RAM fallback. |
| **Security & Auth** | **Passlib (Argon2id) & PyJWT** | Latest | Memory-hard password hashing and short-lived stateless JWT access/refresh token pairs. |
| **Frontend Framework** | **React / TypeScript** | `19.2.8 / 6.0` | Component-based UI with strict compile-time type validation (`tsc --noEmit`). |
| **Build & Bundler** | **Vite** | `8.2.0` | Next-generation sub-second bundling with Rollup/Vite code splitting. |
| **State Management** | **TanStack React Query** | `5.101.4` | Asynchronous query caching, automatic refetching, and query invalidation. |
| **Data Visualization** | **HTML5 Canvas 2D & Recharts** | `3.10.1` | 60 FPS hardware-accelerated Bezier trajectory rendering and reactive SVG charts. |
| **Containerization** | **Docker & Docker Compose** | Multi-Stage | Isolated container runtime with strict CPU/memory limits and curl healthcheck probes. |

---

## 4. Module 1: IDPS Cyber Operations Center (SOC)

### 4.1 Real-Time Global Attack Map

The centerpiece of the SOC dashboard provides a global situational overview of active cyber attacks across international networks:

1. **High-Definition Vector Landmasses**: Rendered on HTML5 Canvas using cylindrical projection with deep OLED dark-navy atmospherics.
2. **Dynamic Bézier Attack Trajectories**: Live parabolic laser arcs connecting threat epicenters (US, Russia, China, Netherlands, Germany, Brazil) to protected enterprise SOC hubs.
3. **Attack Types Breakdown**:
   - **Brute Force** ($38\%$) — MITRE `T1110` (Credential Guessing & Hydra bursts)
   - **Malware** ($24\%$) — MITRE `T1204` (Malicious Executables & Trojans)
   - **Phishing** ($18\%$) — MITRE `T1566` (Spearphishing links & payloads)
   - **Web Injection** ($12\%$) — MITRE `T1190` (Log4Shell, SQLi, Spring4Shell)
   - **Volumetric / Other** ($8\%$) — MITRE `T1071` (Mirai SYN & UDP Amplification Floods)
4. **2D World / 3D Sphere Switcher**: Toggle between a flat Mercator world map and an interactive 3D rotating globe.

---

### 4.2 Machine Learning Behavioral Anomaly Engine

Implemented in `backend/app/services/anomaly_service.py`:
- **Algorithm**: Unsupervised **Isolation Forest** (30 estimators, $0.1$ contamination) calibrated against baseline normal operational telemetry.
- **Statistical Fallback**: Multi-variable Z-score deviation model calculating deviations in `bytes_sent`, `bytes_received`, `packets`, and `duration`.
- **Explainability**: Every detection includes human-readable feature deviations (e.g., *“Traffic metrics [Sent: 54KB, Packets: 42] deviate significantly from learned baseline”*).

---

### 4.3 Curated & Custom Dataset Forensics

Implemented in `backend/app/services/dataset_service.py` and `frontend/src/pages/PcapPage.tsx`:
- **APT29 Lateral Movement**: Multi-stage attack with LSASS memory dumps, SMB lateral propagation, and ransomware encryption.
- **CIC-IDS2017 Botnet**: High-volume TCP SYN flood and UDP amplification reflection telemetry.
- **OWASP Zero-Day Suite**: Log4Shell (CVE-2021-44228), Spring4Shell (CVE-2022-22965), and SQL injection auth bypasses.
- **NSL-KDD Reconnaissance**: Stealth FIN scans, Nmap aggressive sweeps, and brute-force bursts.
- **Custom Ingestion**: Drag-and-drop ingestion of raw CSV, TSV, JSON, JSONL, Syslog, and binary PCAP captures with automatic schema normalization.

---

## 5. Module 2: DevOps & DevSecOps Engineering Hub

Accessible directly via `/devops` or the header fast-switcher, this module presents the entire continuous integration, containerization, and security posture of the project:

### 5.1 The 7 Automated CI/CD Quality Gates

```text
[Gate 1: Lint & Code Quality]  --> [Gate 2: TypeScript Gate]  --> [Gate 3: Pytest 38 Tests]
                                                                        ↓
[Gate 7: Healthcheck Probes]   <-- [Gate 6: Docker Multi-Stage] <-- [Gate 5: Bandit SAST] <-- [Gate 4: Gitleaks Scan]
```

1. **Gate 1: Code Quality & Linting** (`oxlint` / `flake8`): Validates 2,500+ modules against strict PEP-8 and ESLint standards.
2. **Gate 2: TypeScript Type Gate** (`tsc --noEmit`): Ensures zero type discrepancies across React 19 interfaces.
3. **Gate 3: Backend Pytest Suite** (`pytest tests/ -v`): 38 automated test cases covering authentication, detection, datasets, reporting, and MITRE mapping ($100\%$ pass rate).
4. **Gate 4: Secret & Credential Leak Scan** (`Gitleaks`): Scans git history and staging diffs for hardcoded passwords, RSA keys, and API tokens.
5. **Gate 5: SAST Security Analysis** (`Bandit AST`): Analyzes Python AST syntax trees for SQLi, SSRF, and unsafe deserialization.
6. **Gate 6: Multi-Stage Container Packaging**: Builds ultra-lean container images (Python 3.11 Slim and Alpine Nginx).
7. **Gate 7: Zero-Downtime Health Probes**: Continuous curl polling on `/api/health` with automated restart bounds.

---

### 5.2 Chaos & Failure Injection Sandbox

The DevOps module includes an interactive failure simulator:
- **Test Secret Leak Gate**: Injects a synthetic exposed AWS credential (`AKIAIOSFODNN7EXAMPLE`) to demonstrate Gitleaks blocking the build at Gate #4.
- **Test Regression Gate**: Injects an authentication token discrepancy to demonstrate Pytest blocking deployment at Gate #3.
- **Standard 100% Pass**: Runs full end-to-end green build and outputs passing exit codes.

---

### 5.3 Container Resource Budget & Specs

Configured in `docker-compose.yml`:
- **`aresx-backend`**: CPU Limit: $1.0\text{ CPU}$, RAM Limit: $512\text{ MB}$, Restart Policy: `unless-stopped`, Port: `8000:8000`.
- **`aresx-frontend`**: CPU Limit: $0.5\text{ CPU}$, RAM Limit: $256\text{ MB}$, Reverse Proxy: Nginx Alpine, Port: `5173:80`.

---

## 6. How to Run & Verify the Entire Platform

### 1. Cross-Platform Local Execution
```bash
python start.py
```

### 2. Multi-Container Docker Execution
```bash
docker compose up --build
```

### 3. Run Automated DevSecOps Pipeline Audit Locally
```bash
python scripts/devops_check.py
```

### 4. Run Pytest Suite Directly
```bash
cd backend
python -m pytest tests/ -v
```

---

## 7. Key Presentation Talking Points

1. **Unified Multi-Project Architecture**: Demonstrates dual mastery of **Cybersecurity Operations (IDPS/SOC)** and **Cloud Engineering (DevOps/DevSecOps)** within a single clean, high-performance application.
2. **Shift-Left Security Enforcement**: Security is not an afterthought; Gitleaks and Bandit AST gates verify code before it ever reaches production.
3. **Resilient Resource Optimization**: Operates reliably under strict laptop memory constraints ($\le 512\text{ MB}$) using SQLite WAL mode, asynchronous FastAPI routes, and lightweight statistical ML.
