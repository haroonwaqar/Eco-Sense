# EcoSense Frontend Startup Script
Write-Host "🚀 Starting EcoSense Frontend..." -ForegroundColor Green

# Check if we're in the right directory
if (-not (Test-Path "frontend\package.json")) {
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

# Start the frontend
Write-Host "`n🚀 Starting frontend server..." -ForegroundColor Yellow
Write-Host "   Frontend will be available at http://localhost:3000" -ForegroundColor Cyan
Write-Host "`n" -ForegroundColor White

Set-Location frontend
npm run dev
