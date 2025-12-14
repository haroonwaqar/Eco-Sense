# EcoSense Backend Startup Script
Write-Host "🚀 Starting EcoSense Backend..." -ForegroundColor Green

# Check if we're in the right directory
if (-not (Test-Path "backend\server.js")) {
    Write-Host "❌ Error: Please run this script from the ECOSENSE root directory" -ForegroundColor Red
    exit 1
}

# Check Node.js
Write-Host "`n📦 Checking Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found. Please install Node.js 18+ first." -ForegroundColor Red
    exit 1
}

# Check Python
Write-Host "`n🐍 Checking Python..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✅ Python version: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python not found. Please install Python 3.8+ first." -ForegroundColor Red
    exit 1
}

# Check Python dependencies
Write-Host "`n📚 Checking Python dependencies..." -ForegroundColor Yellow
$requirementsPath = "Chatbot\backend\requirements.txt"
if (Test-Path $requirementsPath) {
    Write-Host "✅ Requirements file found" -ForegroundColor Green
    Write-Host "💡 If you haven't installed Python dependencies yet, run:" -ForegroundColor Cyan
    Write-Host "   cd Chatbot\backend; pip install -r requirements.txt" -ForegroundColor Cyan
} else {
    Write-Host "❌ Requirements file not found at $requirementsPath" -ForegroundColor Red
}

# Start the backend
Write-Host "`n🚀 Starting backend server..." -ForegroundColor Yellow
Write-Host "   This will start both Express (port 5000) and Python chatbot (port 8001)" -ForegroundColor Cyan
Write-Host "`n" -ForegroundColor White

Set-Location backend
npm run dev
