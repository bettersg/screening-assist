#!/bin/bash

# Stop all services

echo "🛑 Stopping Social Service Screening Assistant..."

# Kill processes by PID if available
if [ -f "logs/backend.pid" ]; then
    BACKEND_PID=$(cat logs/backend.pid)
    echo "Stopping backend (PID: $BACKEND_PID)..."
    kill $BACKEND_PID 2>/dev/null || echo "Backend already stopped"
    rm logs/backend.pid
fi

if [ -f "logs/frontend.pid" ]; then
    FRONTEND_PID=$(cat logs/frontend.pid)
    echo "Stopping frontend (PID: $FRONTEND_PID)..."
    kill $FRONTEND_PID 2>/dev/null || echo "Frontend already stopped"
    rm logs/frontend.pid
fi

# Kill any remaining processes on ports
echo "Clearing ports..."
lsof -ti :3001 | xargs kill -9 2>/dev/null || echo "Port 3001 is free"
lsof -ti :8000 | xargs kill -9 2>/dev/null || echo "Port 8000 is free"
lsof -ti :5173 | xargs kill -9 2>/dev/null || echo "Port 5173 is free"

echo "✓ All services stopped"
