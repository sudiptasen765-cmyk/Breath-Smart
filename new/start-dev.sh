#!/bin/bash

echo "🚀 Starting Breathe-Smart Development Servers..."
echo ""

# Start backend in background
cd "Breathe-Smart2.0 (1)/backend"
npm start &
BACKEND_PID=$!

# Go back to root and start frontend
cd ../..
npm run dev &
FRONTEND_PID=$!

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit
}

# Trap SIGINT and SIGTERM
trap cleanup SIGINT SIGTERM

# Wait for both processes
wait
