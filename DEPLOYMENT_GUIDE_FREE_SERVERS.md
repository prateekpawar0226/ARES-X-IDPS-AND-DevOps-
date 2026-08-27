# 🚀 ARES-X IDPS — Free Server Deployment Master Guide

This guide explains how to deploy your **ARES-X IDPS Platform** onto live public servers using **100% free resources** with **zero subscription costs**, zero paid cloud tiers, and zero credit cards required.

---

## 📋 Overview of 100% Free Deployment Methods

| Method | Provider | Cost | Persistence | Setup Time | Best For |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Method 1** | **Cloudflare Public Tunnel** | **$0.00** | Active while computer is on | **10 Seconds** | Instant live public demo link with SSL |
| **Method 2** | **Render.com Free Cloud** | **$0.00** | 24/7 Cloud Service | **2 Minutes** | 1-Click GitHub repository auto-deploy |
| **Method 3** | **Koyeb / Fly.io Cloud** | **$0.00** | 24/7 Cloud Service | **3 Minutes** | Single-container Docker cloud deployment |
| **Method 4** | **Vercel + Render Cloud** | **$0.00** | 24/7 Cloud Service | **3 Minutes** | Global CDN frontend + Python backend |
| **Method 5** | **Oracle Cloud Always Free VM** | **$0.00** | 24/7 Permanent Cloud VPS | **5 Minutes** | Full Ubuntu cloud server (4 OCPU, 24GB RAM free forever) |

---

## ⚡ Method 1: Instant Free Public Cloud Tunnel (10 Seconds)
*Use this to instantly get a live, secure `https://*.trycloudflare.com` URL accessible from anywhere in the world.*

### Step 1: Run the Public Server Launcher
On Windows:
```cmd
scripts\start_public_server.bat
```
Or on Linux / macOS / Terminal:
```bash
python scripts/cloud_tunnel.py 5173
```

### Step 2: Access Your Live URL
The script will automatically connect to Cloudflare's global edge network and print your live public address:
```
🚀 YOUR ARES-X IDPS IS NOW LIVE ON THE PUBLIC INTERNET!
   Public Secure URL: https://cyber-aresx-demo-1234.trycloudflare.com
```
*Anyone with this link can view the SOC dashboard, send sensor telemetry, or trigger attack simulations.*

---

## 🌐 Method 2: 1-Click Free Cloud Deployment on Render.com (24/7)

Your repository includes a pre-configured `render.yaml` infrastructure blueprint.

### Step 1: Create a Free Account on Render
1. Go to [https://render.com](https://render.com) and sign in with your GitHub account.

### Step 2: Deploy from GitHub
1. In the Render Dashboard, click **New +** &rarr; **Blueprint**.
2. Select your repository: `prateekpawar0226/ARES-X-IDPS-AND-DevOps-`.
3. Render will detect `render.yaml` automatically.
4. Click **Apply**.

### Step 3: Done!
Render automatically builds and deploys both the React frontend and FastAPI backend.

🎉 **Your Live Cloud Server**: [https://ares-x-idps-and-devops.onrender.com/](https://ares-x-idps-and-devops.onrender.com/)

---

## 🐳 Method 3: Deploy via Unified Docker Container (Koyeb / Fly.io / Railway)

Your repository includes a multi-stage production `Dockerfile` that packages the frontend, backend, WebSockets, and ML anomaly engine into a single container.

### Deploying on Koyeb (100% Free):
1. Sign up at [https://www.koyeb.com](https://www.koyeb.com).
2. Click **Create App** &rarr; select **GitHub**.
3. Choose `prateekpawar0226/ARES-X-IDPS-AND-DevOps-`.
4. Select **Dockerfile** as the build type.
5. Set Port to `8000`.
6. Click **Deploy**. Your app will be live at `https://<your-app>.koyeb.app`.

---

## ⚡ Method 4: Frontend on Vercel + Backend on Render

If you prefer global edge CDN hosting for the frontend:

### Deploying Frontend on Vercel:
1. Go to [https://vercel.com](https://vercel.com) and connect your GitHub repo.
2. Select `frontend` as the root directory.
3. Add Environment Variable:
   - `VITE_API_BASE`: `https://<your-render-backend-url>/api`
   - `VITE_WS_HOST`: `<your-render-backend-url-without-https>`
4. Click **Deploy**. Your frontend is live on Vercel's global CDN!

---

## 🐧 Method 5: Deploy on a Free Linux VPS (Oracle Cloud Always Free / AWS Free Tier)

If you have a free Linux server (e.g., Oracle Cloud Always Free 4-Core ARM VM or Ubuntu VPS):

```bash
# 1. Clone your repo
git clone https://github.com/prateekpawar0226/ARES-X-IDPS-AND-DevOps-.git
cd ARES-X-IDPS-AND-DevOps-

# 2. Run with Docker Compose
docker compose up -d

# 3. View live logs
docker compose logs -f
```
Your IDPS SOC is running in production with auto-restart on port 80 and 5173!

---

## 🛡️ Default SOC Login Credentials
- **Username**: `admin`
- **Password**: `AresX@2024!Secure`
- **Analyst Username**: `analyst`
- **Analyst Password**: `AresX@2024!Analyst`
