#!/usr/bin/env python3
"""
Start script to run both frontend and backend servers
Usage: python start-dev.py
"""

import subprocess
import sys
import os
import signal
import time
from pathlib import Path

# Get the script directory
script_dir = Path(__file__).parent.absolute()
backend_dir = script_dir / "Breathe-Smart2.0 (1)" / "backend"

# Check if directories exist
if not backend_dir.exists():
    print(f"❌ Error: Backend directory not found at {backend_dir}")
    sys.exit(1)

processes = []

def cleanup():
    """Cleanup function to terminate all processes"""
    print("\n\n🛑 Shutting down servers...")
    for process in processes:
        try:
            if sys.platform == "win32":
                # On Windows, use taskkill for more reliable termination
                subprocess.run(
                    ["taskkill", "/F", "/T", "/PID", str(process.pid)],
                    capture_output=True,
                    timeout=5
                )
            else:
                process.send_signal(signal.SIGTERM)
                try:
                    process.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    process.kill()
        except Exception as e:
            print(f"⚠️  Warning: Error stopping process: {e}")

def signal_handler(sig, frame):
    """Handle Ctrl+C gracefully"""
    cleanup()
    print("👋 Servers stopped. Goodbye!")
    sys.exit(0)

def main():
    global processes
    
    # Register signal handlers
    signal.signal(signal.SIGINT, signal_handler)
    if sys.platform != "win32":
        signal.signal(signal.SIGTERM, signal_handler)
    
    print("🚀 Starting Breathe-Smart Development Servers...\n")
    
    try:
        # Start backend server
        print("📦 Starting backend server...")
        backend_cmd = ["npm", "start"]
        if sys.platform == "win32":
            backend_process = subprocess.Popen(
                backend_cmd,
                cwd=str(backend_dir),
                shell=True,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1
            )
        else:
            backend_process = subprocess.Popen(
                backend_cmd,
                cwd=str(backend_dir),
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1
            )
        processes.append(backend_process)
        print("✅ Backend server process started")
        
        # Give backend a moment to start
        time.sleep(2)
        
        # Start frontend server
        print("⚛️  Starting frontend server...")
        frontend_cmd = ["npm", "run", "dev"]
        if sys.platform == "win32":
            frontend_process = subprocess.Popen(
                frontend_cmd,
                cwd=str(script_dir),
                shell=True,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1
            )
        else:
            frontend_process = subprocess.Popen(
                frontend_cmd,
                cwd=str(script_dir),
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1
            )
        processes.append(frontend_process)
        print("✅ Frontend server process started\n")
        
        print("=" * 60)
        print("🎉 Both servers are running!")
        print("📡 Backend: http://localhost:3000")
        print("🌐 Frontend: http://localhost:5173 (check terminal output)")
        print("=" * 60)
        print("\n💡 Tip: Check the terminal output above for server logs")
        print("Press Ctrl+C to stop both servers\n")
        print("-" * 60)
        
        # Stream output from both processes
        import threading
        
        def stream_output(process, name):
            try:
                for line in iter(process.stdout.readline, ''):
                    if line:
                        print(f"[{name}] {line.rstrip()}")
            except Exception as e:
                print(f"[{name}] Error reading output: {e}")
        
        # Start output streaming threads
        backend_thread = threading.Thread(
            target=stream_output,
            args=(backend_process, "BACKEND"),
            daemon=True
        )
        frontend_thread = threading.Thread(
            target=stream_output,
            args=(frontend_process, "FRONTEND"),
            daemon=True
        )
        
        backend_thread.start()
        frontend_thread.start()
        
        # Wait for processes
        while True:
            if backend_process.poll() is not None:
                print("\n⚠️  Backend server stopped unexpectedly")
                break
            if frontend_process.poll() is not None:
                print("\n⚠️  Frontend server stopped unexpectedly")
                break
            time.sleep(1)
            
    except KeyboardInterrupt:
        signal_handler(None, None)
    except Exception as e:
        print(f"❌ Error: {e}")
        cleanup()
        sys.exit(1)

if __name__ == "__main__":
    main()
