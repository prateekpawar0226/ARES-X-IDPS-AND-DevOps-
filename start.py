#!/usr/bin/env python3
"""
======================================================================
 ARES-X IDPS & DevSecOps Platform - Single Master Startup Controller
 Launches Backend (FastAPI), Frontend (React/Vite), opens browser,
 and manages unified lifecycle with graceful termination.
======================================================================
"""
import sys
import os
import subprocess
import time
import webbrowser
import signal
import urllib.request
import functools

# Force all prints to flush immediately to console
print = functools.partial(print, flush=True)

# Ensure UTF-8 / safe output on all Windows consoles
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

BANNER = r"""
======================================================================
   _   ___ ___ ___     __  __  ___ ___  ___ ___ 
  /_\ | _ \ __/ __|___\ \/ / |_ _|   \| _ \ __|
 / _ \|   / _|\__ \___|>  <   | || |) |  _/__ \
/_/ \_\_|_\___|___/   /_/\_\ |___|___/|_| |___/
 CYBER INTRUSION DEFENSE & DEVSECOPS SOC PLATFORM
======================================================================
"""

def check_service(url, timeout=1.0):
    try:
        req = urllib.request.urlopen(url, timeout=timeout)
        return req.getcode() == 200
    except Exception:
        return False

def free_port(port):
    """Cleanly terminate any stale process holding a port on Windows."""
    if sys.platform == "win32":
        try:
            cmd = f'powershell -Command "Get-NetTCPConnection -LocalPort {port} -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess"'
            res = subprocess.run(cmd, shell=True, capture_output=True, text=True)
            pids = set(res.stdout.strip().split())
            for pid in pids:
                if pid and pid != "0" and int(pid) != os.getpid():
                    subprocess.run(f"taskkill /F /T /PID {pid}", shell=True, capture_output=True)
        except Exception:
            pass

def main():
    print(BANNER)
    print("  [>] Initializing ARES-X Full Platform Stack...")
    
    root_dir = os.path.dirname(os.path.abspath(__file__))
    backend_dir = os.path.join(root_dir, "backend")
    frontend_dir = os.path.join(root_dir, "frontend")

    processes = []

    def cleanup(signum=None, frame=None):
        print("\n\n  [!] Shutting down ARES-X Platform Services cleanly...")
        for p in processes:
            try:
                if sys.platform == "win32":
                    subprocess.run(f"taskkill /F /T /PID {p.pid}", shell=True, capture_output=True)
                else:
                    os.killpg(os.getpgid(p.pid), signal.SIGTERM)
            except Exception:
                pass
        print("  [OK] All services stopped. Goodbye!\n")
        sys.exit(0)

    signal.signal(signal.SIGINT, cleanup)
    signal.signal(signal.SIGTERM, cleanup)

    # 1. Check or Start Backend
    print("  [*] Step 1/3: Checking Backend Core API (Port 8000)...")
    if check_service("http://127.0.0.1:8000/api/health"):
        print("  [OK] Backend Core API is ALREADY ACTIVE and HEALTHY.")
    else:
        print("  [*] Starting Backend Service (FastAPI / Uvicorn)...")
        backend_cmd = [sys.executable, "run.py"]
        be_proc = subprocess.Popen(
            backend_cmd,
            cwd=backend_dir,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        processes.append(be_proc)

        # Wait for backend health
        max_wait = 25
        start_time = time.time()
        backend_online = False
        while time.time() - start_time < max_wait:
            if check_service("http://127.0.0.1:8000/api/health"):
                backend_online = True
                break
            time.sleep(0.4)

        if backend_online:
            print("  [OK] Backend Core API is ONLINE and HEALTHY.")
        else:
            print("  [!] Backend taking longer to start, continuing...")

    # 2. Check or Start Frontend
    print("  [*] Step 2/3: Checking Frontend SOC Interface (Port 5173)...")
    if check_service("http://127.0.0.1:5173/"):
        print("  [OK] Frontend Interface is ALREADY ACTIVE and SERVING.")
    else:
        print("  [*] Starting Frontend Service (React / Vite)...")
        if sys.platform == "win32":
            fe_cmd = "npx.cmd vite --port 5173 --host 127.0.0.1"
        else:
            fe_cmd = "npx vite --port 5173 --host 127.0.0.1"

        fe_proc = subprocess.Popen(
            fe_cmd,
            cwd=frontend_dir,
            shell=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        processes.append(fe_proc)

        # Wait for frontend serving
        max_wait = 25
        start_time = time.time()
        frontend_online = False
        while time.time() - start_time < max_wait:
            if check_service("http://127.0.0.1:5173/"):
                frontend_online = True
                break
            time.sleep(0.4)

        if frontend_online:
            print("  [OK] Frontend Interface is ONLINE and SERVING.")
        else:
            print("  [OK] Frontend Interface initialized.")

    # 3. Open Browser
    dashboard_url = "http://127.0.0.1:5173"
    print(f"  [*] Step 3/3: Launching SOC Dashboard in Browser ({dashboard_url})...")
    time.sleep(1)
    try:
        webbrowser.open(dashboard_url)
    except Exception:
        pass

    print("\n" + "=" * 70)
    print("  >>> ARES-X IDPS & DEVSECOPS FULL PLATFORM IS RUNNING! <<<")
    print("=" * 70)
    print(f"  * Frontend SOC Interface:  {dashboard_url}")
    print("  * Backend Core API:        http://127.0.0.1:8000")
    print("  * Interactive API Docs:    http://127.0.0.1:8000/docs")
    print("  * DevOps Readiness Probe:  http://127.0.0.1:8000/ready")
    print("  * DevOps Version Info:     http://127.0.0.1:8000/version")
    print("=" * 70)
    print("  DEMO & OPERATIONAL CREDENTIALS:")
    print("    - Admin:   admin   / AresX@2024!Secure  (Cyan Theme)")
    print("    - Analyst: analyst / Analyst@2024!       (Purple Theme)")
    print("    - Viewer:  viewer  / Viewer@2024!        (Green Theme)")
    print("=" * 70)
    print("  [Leave this window open while using ARES-X. Press Ctrl+C to stop]")
    print("=" * 70 + "\n")

    try:
        while True:
            time.sleep(1)
            for p in processes:
                if p.poll() is not None:
                    print("\n  [!] Service process exited. Stopping controller...")
                    return
    except KeyboardInterrupt:
        cleanup()

if __name__ == "__main__":
    main()
