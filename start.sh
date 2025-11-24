#!/bin/bash

# WhatsApp Group Creator - Start Script
# Starts both backend and frontend

echo "🚀 Starting WhatsApp Group Creator..."

# Set SSL certificates
export SSL_CERT_FILE=$(python3.11 -m certifi 2>/dev/null || echo "")
export REQUESTS_CA_BUNDLE=$(python3.11 -m certifi 2>/dev/null || echo "")

# Check if Python 3.11 is available
if ! command -v python3.11 &> /dev/null; then
    echo "❌ Python 3.11 not found. Please install Python 3.11+"
    exit 1
fi

# Start backend in background
echo "📦 Starting backend..."
cd backend
npm run start:dev > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# Wait for backend to start
sleep 5

# Start frontend
echo "🎨 Starting frontend..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Services started!"
echo "   Backend: http://localhost:3000 (PID: $BACKEND_PID)"
echo "   Frontend: http://localhost:5173 (PID: $FRONTEND_PID)"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for user interrupt
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT
wait

