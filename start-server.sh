#!/bin/bash

# Dogtas Furniture Store - Server Startup Script

echo "🚀 Starting Dogtas Furniture Store Server..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# No external dependencies needed for simple-server.mjs

# Start the server
echo "🌟 Starting server on port 3001..."
echo "📊 API endpoints available at: http://localhost:3001/api"
echo "🔗 Health check: http://localhost:3001/api/health"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

node simple-server.mjs