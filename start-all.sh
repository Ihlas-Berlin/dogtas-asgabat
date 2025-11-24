#!/bin/bash

echo "🚀 Starting Dogtas Furniture Store..."

# Kill any existing processes
echo "🔄 Stopping existing processes..."
pkill -f "node simple-server.mjs" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true

# Wait a moment
sleep 2

# Start backend server
echo "🔧 Starting backend server (port 3001)..."
node simple-server.mjs &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Check if backend is running
if curl -s http://localhost:3001/api/health > /dev/null; then
    echo "✅ Backend server is running on http://localhost:3001"
else
    echo "❌ Backend server failed to start"
    exit 1
fi

# Start frontend server
echo "🎨 Starting frontend server (port 8080)..."
npm run dev &
FRONTEND_PID=$!

# Wait for frontend to start
sleep 5

# Check if frontend is running
if curl -s http://localhost:8080 > /dev/null; then
    echo "✅ Frontend server is running on http://localhost:8080"
    echo ""
    echo "🎉 Both servers are running!"
    echo "📱 Frontend: http://localhost:8080"
    echo "🔧 Backend: http://localhost:3001"
    echo "🛠️  Admin: http://localhost:8080/admin"
    echo ""
    echo "Press Ctrl+C to stop both servers"
    
    # Wait for user to stop
    wait
else
    echo "❌ Frontend server failed to start"
    kill $BACKEND_PID 2>/dev/null || true
    exit 1
fi