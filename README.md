# 🛡️ ARES-X IDPS & DevOps Engineering Platform

> **Adaptive Real-Time Enterprise Security & Intrusion Defense Platform**  
> *Student-Friendly • 100% Free Self-Hosted • Real-World Device & Tool Connectivity*

[![Live Server](https://img.shields.io/badge/Live%20Server-Online%20%F0%9F%9F%A2-brightgreen)](https://ares-x-idps-and-devops.onrender.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.13-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg)](https://reactjs.org/)
[![Docker](https://img.shields.io/badge/Docker-Multi--Stage-2496ED.svg)](https://www.docker.com/)
[![Tests](https://img.shields.io/badge/Tests-39%2F39%20Passing%20(100%25)-success)](https://github.com/prateekpawar0226/ARES-X-IDPS-AND-DevOps-)

---

## 🌐 1-Click Live Production Deployment

Access the live cloud instance of ARES-X IDPS:

🔗 **Live Cloud URL**: [https://ares-x-idps-and-devops.onrender.com/](https://ares-x-idps-and-devops.onrender.com/)

### 🔑 Default Credentials:
- **Admin**: `admin` / `AresX@2024!Secure`
- **Analyst**: `analyst` / `AresX@2024!Analyst`

---

## 🚀 Connect Your Personal Device to the Live Cloud Server in 30 Seconds

Stream live telemetry from your personal laptop, Raspberry Pi, home router, or Linux VM straight to your cloud SOC:

```bash
# On Windows (Admin Command Prompt / PowerShell):
python scripts\ares_sensor_agent.py --server https://ares-x-idps-and-devops.onrender.com/api --device-name "My-Laptop"

# On Linux / Raspberry Pi:
sudo python3 scripts/ares_sensor_agent.py --server https://ares-x-idps-and-devops.onrender.com/api --mode live-sniff
```

---

## 🌟 Key Features

1. **Dual Detection Engine**:
   - **Signature Matching**: Real-time rule evaluation (Port scans, Brute force, Malware, C2 beacons, SQLi).
   - **ML Anomaly Detection**: Unsupervised **Isolation Forest** machine learning detecting zero-day traffic spikes and unusual payloads.
2. **Interactive 3D Threat Visualization**:
   - **3D Global Attack Map**: Real-time geographic threat arcs with rotating globe and tactical radar.
   - **MITRE ATT&CK Matrix**: Interactive enterprise technique navigator with coverage percentages.
3. **Personal IDPS & Device Hub (`/connect`)**:
   - 1-Click Python sensor agent for Windows, Linux, macOS, Raspberry Pi, Docker.
   - Built-in ingestion adapters for **Suricata (`eve.json`)**, **Zeek (`conn.log`)**, **Snort 3**, and **tshark**.
   - Universal Webhook & cURL Sandbox.
4. **DevOps & DevSecOps Engineering Hub (`/devops`)**:
   - Live interactive CI/CD pipeline simulation.
   - Secret leak scanners, SAST security gates, Docker container security scanners.
5. **Beginner Architecture Tour (`/guide`)**:
   - Step-by-step beginner guide explaining every module, network flow, and security concept with architecture diagrams.
6. **Automated Incident Dossiers & Email Dispatch**:
   - Executive PDF/HTML summary exports.
   - Live Threat Outbox and SMTP email dispatch.

---

## 💻 Local Quickstart

### Prerequisites
- Python 3.10+
- Node.js 18+ (or Docker)

### Run Locally (1 Command)
```bash
# Windows:
start.bat

# Linux / macOS:
python3 start.py
```
Open **`http://localhost:5173`** (Frontend) or **`http://127.0.0.1:8000/docs`** (Interactive API Docs).

---

## 🐳 Docker Deployment
```bash
docker compose up -d
```

---

## 📜 Documentation Index

- [Free Server Deployment Guide](file:///d:/Projects/IDPS%20SYSTEM/DEPLOYMENT_GUIDE_FREE_SERVERS.md)
- [Master Architecture & Technology Reference](file:///d:/Projects/IDPS%20SYSTEM/ARES_X_MASTER_ARCHITECTURE_AND_TECHNOLOGY_REFERENCE.md)
- [IDPS Specifications](file:///d:/Projects/IDPS%20SYSTEM/IDPS%20documents/)
- [DevOps Specifications](file:///d:/Projects/IDPS%20SYSTEM/devops%20documents/)

---

## ⚖️ Safety & Compliance
Only monitor or block traffic on systems and networks for which you have explicit authorization. Use Safe Demo Mode and authorized PCAPs for demonstration.
