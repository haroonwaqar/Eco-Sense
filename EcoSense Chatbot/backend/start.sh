#!/bin/bash
# Startup script for the backend server
# This script activates the virtual environment and starts the server

cd "$(dirname "$0")"

echo "🚀 Starting EcoSense Chatbot Backend..."
echo "📦 Activating virtual environment..."

source .venv/bin/activate

echo "✅ Virtual environment activated"
echo "🌐 Starting FastAPI server on http://localhost:8000"
echo "⏳ Loading AI model (this may take a few minutes on first run)..."
echo ""

python3 main.py

