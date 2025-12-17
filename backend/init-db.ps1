# PowerShell script to initialize the database
Write-Host "🌱 Eco Sense - Database Setup" -ForegroundColor Green
Write-Host ""

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "📝 Creating .env file..." -ForegroundColor Yellow
    
    $dbUrl = Read-Host "Enter DATABASE_URL (e.g., postgresql://postgres:password@localhost:5432/ecosense)"
    $apiKey = Read-Host "Enter OPENWEATHER_API_KEY (or press Enter to skip)"
    
    $envContent = @"
# Database
DATABASE_URL="$dbUrl"

# API Keys
OPENWEATHER_API_KEY=$apiKey
AQICN_API_KEY=9f1103726093bd307fee7132a2fc6bd3871ee23b

# Server
PORT=5000

# Cities to monitor (comma-separated)
CITIES=Lahore,Karachi,Islamabad
"@
    
    $envContent | Out-File -FilePath ".env" -Encoding utf8
    Write-Host "✅ .env file created!" -ForegroundColor Green
} else {
    Write-Host "✅ .env file already exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
npm install

Write-Host ""
Write-Host "🔧 Generating Prisma Client..." -ForegroundColor Yellow
npm run prisma:generate

Write-Host ""
Write-Host "🗄️  Running database migrations..." -ForegroundColor Yellow
Write-Host "   (This will create the database tables)" -ForegroundColor Gray
npm run prisma:migrate

Write-Host ""
Write-Host "✅ Database setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Make sure your PostgreSQL database is running" -ForegroundColor White
Write-Host "2. Verify connection: npm run setup-database" -ForegroundColor White
Write-Host "3. Start the server: npm run dev" -ForegroundColor White

