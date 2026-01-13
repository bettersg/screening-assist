#!/bin/bash

# Social Service Screening Assistant Startup Script
# This script starts both backend and frontend servers

set -e

echo "🚀 Starting Social Service Screening Assistant..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Ollama is running
echo -e "${BLUE}Checking Ollama...${NC}"
if curl -s http://127.0.0.1:11434/api/tags > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Ollama is running${NC}"
else
    echo -e "${YELLOW}⚠ Ollama is not running. Please start Ollama first:${NC}"
    echo "  ollama serve"
    echo ""
    read -p "Press Enter to continue anyway, or Ctrl+C to exit..."
fi

# Kill any processes on ports 3001 and 8000
echo -e "${BLUE}Clearing ports...${NC}"
lsof -ti :3001 | xargs kill -9 2>/dev/null || echo "Port 3001 is free"
lsof -ti :8000 | xargs kill -9 2>/dev/null || echo "Port 8000 is free"
lsof -ti :5173 | xargs kill -9 2>/dev/null || echo "Port 5173 is free"

# Check if .env exists
if [ ! -f "backend/.env" ]; then
    echo -e "${YELLOW}⚠ No .env file found. Creating from .env.example...${NC}"
    cp backend/.env.example backend/.env
    echo -e "${YELLOW}Please edit backend/.env with your configuration${NC}"
fi

# Start backend
echo ""
echo -e "${BLUE}Starting Backend (Port 8000)...${NC}"
cd backend

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo -e "${YELLOW}Creating virtual environment...${NC}"
    python3 -m venv venv
fi

# Activate virtual environment and install dependencies
source venv/bin/activate
if [ ! -f "venv/.installed" ]; then
    echo -e "${YELLOW}Installing backend dependencies...${NC}"
    pip install -r requirements.txt
    touch venv/.installed
fi

# Start backend in background
echo -e "${GREEN}✓ Starting FastAPI backend...${NC}"
python -m api.main > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

# Wait for backend to start
echo "Waiting for backend to start..."
for i in {1..30}; do
    if curl -s http://localhost:8000/health > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Backend is ready${NC}"
        break
    fi
    sleep 1
    if [ $i -eq 30 ]; then
        echo -e "${RED}✗ Backend failed to start. Check logs/backend.log${NC}"
        kill $BACKEND_PID 2>/dev/null
        exit 1
    fi
done

cd ..

# Start frontend
echo ""
echo -e "${BLUE}Starting Frontend (Port 3001)...${NC}"
cd frontend

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing frontend dependencies...${NC}"
    npm install
fi

# Start frontend in background
echo -e "${GREEN}✓ Starting Vite dev server...${NC}"
npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"

cd ..

# Create logs directory if it doesn't exist
mkdir -p logs

# Save PIDs for cleanup
echo $BACKEND_PID > logs/backend.pid
echo $FRONTEND_PID > logs/frontend.pid

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}✓ All services started successfully!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${BLUE}Services:${NC}"
echo "  Backend:  http://localhost:8000"
echo "  API Docs: http://localhost:8000/docs"
echo "  Frontend: http://localhost:3001"
echo ""
echo -e "${BLUE}Logs:${NC}"
echo "  Backend:  tail -f logs/backend.log"
echo "  Frontend: tail -f logs/frontend.log"
echo ""
echo -e "${YELLOW}To stop all services, run:${NC}"
echo "  ./stop.sh"
echo ""
echo -e "${YELLOW}Or press Ctrl+C to stop this script (services will continue running)${NC}"
echo ""

# Keep script running and show logs
trap "echo 'Use ./stop.sh to stop services'; exit 0" INT

# Follow logs
tail -f logs/backend.log logs/frontend.log
