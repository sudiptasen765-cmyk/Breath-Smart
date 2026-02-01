#!/usr/bin/env python3
"""
Simple script to start both frontend and backend servers
Usage: python start.py
"""

import subprocess
import sys
from pathlib import Path

# Get paths
script_dir = Path(__file__).parent.absolute()
backend_dir = script_dir / "Breathe-Smart2.0 (1)" / "backend"

print("🚀 Starting Breathe-Smart Development Servers...\n")

# Check if backend directory exists
if not backend_dir.exists():
    print(f"❌ Error: Backend directory not found at {backend_dir}")
    sys.exit(1)

# Start backend
print("📦 Starting backend server...")
backend_process = subprocess.Popen(
    ["npm", "start"],
    cwd=str(backend_dir),
    shell=(sys.platform == "win32")
)

# Start frontend
print("⚛️  Starting frontend server...")
frontend_process = subprocess.Popen(
    ["npm", "run", "dev"],
    cwd=str(script_dir),
    shell=(sys.platform == "win32")
)

print("\n" + "=" * 60)
print("🎉 Both servers are running!")
print("📡 Backend: http://localhost:3000")
print("🌐 Frontend: http://localhost:5173")
print("=" * 60)
print("\nPress Ctrl+C to stop both servers\n")

try:
    # Wait for both processes
    backend_process.wait()
    frontend_process.wait()
except KeyboardInterrupt:
    print("\n\n🛑 Shutting down servers...")
    if sys.platform == "win32":
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(backend_process.pid)], 
                      capture_output=True)
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(frontend_process.pid)], 
                      capture_output=True)
    else:
        backend_process.terminate()
        frontend_process.terminate()
    print("👋 Servers stopped. Goodbye!")
