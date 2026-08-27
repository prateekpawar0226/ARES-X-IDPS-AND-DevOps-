#!/usr/bin/env python3
"""
===============================================================================
ARES-X IDPS — Zero-Cost Instant Public Cloud Server Launcher
===============================================================================
Creates a 100% free, secure public HTTPS tunnel using Cloudflare's free edge network.
Zero account registration required • Zero credit card • Works behind any firewall/NAT.

Usage:
  python scripts/cloud_tunnel.py
  python scripts/cloud_tunnel.py --port 5173
===============================================================================
"""
import os
import sys
import time
import shutil
import urllib.request
import subprocess
import platform
import re

CLOUDFLARE_URLS = {
    "Windows": "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe",
    "Linux": "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64",
    "Darwin": "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-amd64",
}


def get_cloudflared_binary():
    system = platform.system()
    bin_name = "cloudflared.exe" if system == "Windows" else "cloudflared"
    scripts_dir = os.path.dirname(os.path.abspath(__file__))
    local_bin = os.path.join(scripts_dir, bin_name)

    if shutil.which("cloudflared"):
        return "cloudflared"
    if os.path.exists(local_bin):
        return local_bin

    url = CLOUDFLARE_URLS.get(system)
    if not url:
        print(f"[!] Automatic binary download not supported for {system}. Please install cloudflared manually.")
        sys.exit(1)

    print(f"[*] Downloading free Cloudflare tunnel binary for {system}...")
    try:
        urllib.request.urlretrieve(url, local_bin)
        if system != "Windows":
            os.chmod(local_bin, 0o755)
        print(f"[+] Cloudflare tunnel binary downloaded to: {local_bin}")
        return local_bin
    except Exception as e:
        print(f"[!] Failed to download cloudflared: {e}")
        sys.exit(1)


def start_tunnel(port: int = 5173):
    bin_path = get_cloudflared_binary()
    print(f"\n{'='*70}")
    print(f"🌐  ARES-X IDPS PUBLIC SERVER LAUNCHER (100% FREE CLOUD TUNNEL)")
    print(f"   Forwarding local port: {port}")
    print(f"   Connecting to Cloudflare Global Edge Network...")
    print(f"{'='*70}\n")

    cmd = [bin_path, "tunnel", "--url", f"http://localhost:{port}"]
    process = subprocess.Popen(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
        universal_newlines=True,
    )

    tunnel_url = None
    try:
        for line in process.stdout:
            print(f"   [Tunnel Log] {line.strip()}")
            match = re.search(r"https://[a-zA-Z0-9-]+\.trycloudflare\.com", line)
            if match and not tunnel_url:
                tunnel_url = match.group(0)
                print(f"\n{'*'*70}")
                print(f"🚀  YOUR ARES-X IDPS IS NOW LIVE ON THE PUBLIC INTERNET!")
                print(f"    Public Secure URL: {tunnel_url}")
                print(f"    Share this URL to access your IDPS dashboard from anywhere in the world.")
                print(f"{'*'*70}\n")
    except KeyboardInterrupt:
        print("\n[*] Stopping public tunnel safely...")
        process.terminate()


if __name__ == "__main__":
    target_port = 5173
    if len(sys.argv) > 1 and sys.argv[1].isdigit():
        target_port = int(sys.argv[1])
    start_tunnel(target_port)
