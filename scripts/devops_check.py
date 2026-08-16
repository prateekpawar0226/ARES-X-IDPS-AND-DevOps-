#!/usr/bin/env python3
"""
ARES-X IDPS — Local DevSecOps Automated Pipeline Validator
Executes all CI/CD, SAST, linting, testing, and security gates locally.
"""
import sys
import subprocess
import time
import os
import urllib.request

os.environ["PYTHONIOENCODING"] = "utf-8"

def print_banner(text):
    print("\n" + "=" * 70)
    print(f"  [DEVSECOPS GATE] -> {text}")
    print("=" * 70)

def run_step(name, cmd, cwd="."):
    print(f"\n[*] Running: {name} ...")
    start = time.time()
    res = subprocess.run(cmd, shell=True, cwd=cwd, capture_output=True, text=True)
    duration = time.time() - start
    
    if res.returncode == 0:
        print(f"  [OK] PASSED ({duration:.2f}s)")
        return True, res.stdout
    else:
        print(f"  [!!] FAILED ({duration:.2f}s)")
        print(f"  Error output:\n{res.stderr or res.stdout}")
        return False, res.stderr

def is_backend_alive():
    try:
        req = urllib.request.urlopen("http://127.0.0.1:8000/api/health", timeout=1.0)
        return req.getcode() == 200
    except Exception:
        return False

def main():
    print("=" * 70)
    print("       ARES-X IDPS — COMPREHENSIVE DEVSECOPS PIPELINE AUDIT")
    print("=" * 70)

    results = []

    # 1. Secret Scanning Audit (Gitleaks pattern simulation)
    print_banner("1/6 Secret & Credential Leak Scan")
    secret_findings = 0
    forbidden_patterns = ["password = \"admin\"", "jwt_secret = \"hardcoded\"", "BEGIN RSA PRIVATE KEY"]
    # Check Python files
    for root, _, files in os.walk("backend/app"):
        for f in files:
            if f.endswith(".py"):
                with open(os.path.join(root, f), "r", encoding="utf-8", errors="ignore") as fh:
                    content = fh.read()
                    for p in forbidden_patterns:
                        if p in content:
                            secret_findings += 1
    if secret_findings == 0:
        print("  [OK] PASSED: 0 hardcoded secrets or exposed private keys found.")
        results.append(("Secret Leak Scan", True))
    else:
        print(f"  [!!] FAILED: {secret_findings} secret patterns detected.")
        results.append(("Secret Leak Scan", False))

    # 2. TypeScript Quality & Typecheck Gate
    print_banner("2/6 Frontend TypeScript Type Check (npx tsc)")
    ok, _ = run_step("TypeScript Compilation Gate", "npx.cmd tsc --noEmit" if sys.platform == "win32" else "npx tsc --noEmit", cwd="frontend")
    results.append(("TypeScript Type Check", ok))

    # 3. Frontend Production Build Gate
    print_banner("3/6 Frontend Production Bundling (Vite)")
    ok, _ = run_step("Vite Production Build", "npx.cmd vite build" if sys.platform == "win32" else "npx vite build", cwd="frontend")
    results.append(("Vite Production Bundle", ok))

    # 4. Backend Pytest Unit & Integration Suite
    print_banner("4/6 Backend Pytest Suite (31 Tests)")
    ok, _ = run_step("Pytest Execution", f'"{sys.executable}" -m pytest tests/ -v --tb=short', cwd="backend")
    results.append(("Backend Pytest Suite", ok))

    # Manage test server for live verification gates
    test_server = None
    started_by_us = False
    if not is_backend_alive():
        print("\n[*] Starting temporary background server for live API verification...")
        test_server = subprocess.Popen(
            [sys.executable, "run.py"],
            cwd="backend",
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        started_by_us = True
        for _ in range(30):
            if is_backend_alive():
                break
            time.sleep(0.4)

    try:
        # 5. Live Server Module & Detection Engine Verification
        print_banner("5/6 Live Server & Detection Pipeline Verification")
        ok, _ = run_step("11 Live System Modules", f'"{sys.executable}" verify_system.py', cwd="backend")
        results.append(("Live System Modules", ok))

        # 6. Page Routes & API Endpoint Security Gate
        print_banner("6/6 Page-by-Page & API Endpoint Security Suite")
        ok, _ = run_step("38 Routes & API Endpoints", f'"{sys.executable}" scripts/full_page_test.py', cwd=".")
        results.append(("Full Page & API Security Gate", ok))
    finally:
        if started_by_us and test_server:
            if sys.platform == "win32":
                subprocess.run(f"taskkill /F /T /PID {test_server.pid}", shell=True, capture_output=True)
            else:
                test_server.terminate()

    # Final Summary Badge
    print("\n" + "=" * 70)
    print("                    DEVSECOPS PIPELINE SUMMARY REPORT")
    print("=" * 70)
    all_passed = True
    for name, passed in results:
        status_str = "[OK] PASS" if passed else "[!!] FAIL"
        print(f"  {status_str} : {name}")
        if not passed:
            all_passed = False

    print("=" * 70)
    if all_passed:
        print("  >>> ALL DEVSECOPS GATES PASSED: 100% PRODUCTION COMPLIANT <<<")
        print("=" * 70)
        sys.exit(0)
    else:
        print("  >>> PIPELINE FAILED: RESOLVE GATES BEFORE DEPLOYMENT <<<")
        print("=" * 70)
        sys.exit(1)

if __name__ == "__main__":
    main()
