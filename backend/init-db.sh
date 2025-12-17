#!/bin/bash

# Bash script to initialize the database
echo "🌱 Eco Sense - Database Setup"
echo ""

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file..."
    
    read -p "Enter DATABASE_URL (e.g., postgresql://postgres:password@localhost:5432/ecosense): " db_url
    read -p "Enter OPENWEATHER_API_KEY (or press Enter to skip): " api_key
    
    cat > .env << EOF
# Database
DATABASE_URL="$db_url"

# API Keys
OPENWEATHER_API_KEY=$api_key
AQICN_API_KEY=9f1103726093bd307fee7132a2fc6bd3871ee23b

# Server
PORT=5000

# Cities to monitor (comma-separated)
CITIES=Lahore,Karachi,Islamabad
EOF
    
    echo "✅ .env file created!"
else
    echo "✅ .env file already exists"
fi

echo ""
echo "📦 Installing dependencies..."
npm install

echo ""
echo "🔧 Generating Prisma Client..."
npm run prisma:generate

echo ""
echo "🗄️  Running database migrations..."
echo "   (This will create the database tables)"
npm run prisma:migrate

echo ""
echo "✅ Database setup complete!"
echo ""
echo "Next steps:"
echo "1. Make sure your PostgreSQL database is running"
echo "2. Verify connection: npm run setup-database"
echo "3. Start the server: npm run dev"

