# 🚀 Quick Database Setup

## Windows Setup (PowerShell)

### Option 1: Automated Setup Script
```powershell
cd backend
.\init-db.ps1
```

### Option 2: Manual Setup

#### Step 1: Create .env file
Create a file named `.env` in the `backend/` directory with:

```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/ecosense?schema=public"
OPENWEATHER_API_KEY=your_api_key_here
AQICN_API_KEY=demo
PORT=5000
CITIES=Lahore,Karachi,Islamabad
```

**Important**: Replace `your_password` with your PostgreSQL password and `your_api_key_here` with your OpenWeather API key.

#### Step 2: Create Database (if not exists)
Open PowerShell and run:
```powershell
# If PostgreSQL is in PATH
createdb ecosense

# Or using psql
psql -U postgres -c "CREATE DATABASE ecosense;"
```

#### Step 3: Run Setup Commands
```powershell
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate
```

#### Step 4: Verify Setup
```powershell
npm run setup-database
```

---

## Using Docker (Easiest - No PostgreSQL Installation Needed)

### Step 1: Start PostgreSQL Container
```powershell
docker run --name ecosense-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=ecosense -p 5432:5432 -d postgres:15
```

### Step 2: Create .env file
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ecosense?schema=public"
OPENWEATHER_API_KEY=your_api_key_here
AQICN_API_KEY=demo
PORT=5000
CITIES=Lahore,Karachi,Islamabad
```

### Step 3: Run Migrations
```powershell
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate
```

---

## Troubleshooting

### "Connection refused" or "ECONNREFUSED"
- PostgreSQL is not running
- Start PostgreSQL service: `net start postgresql-x64-15` (adjust version)
- Or check if Docker container is running: `docker ps`

### "Database does not exist"
- Create it: `createdb ecosense` or `psql -U postgres -c "CREATE DATABASE ecosense;"`

### "Authentication failed"
- Check username/password in DATABASE_URL
- Default PostgreSQL user is `postgres`

### "Prisma Client not generated"
- Run: `npm run prisma:generate`

---

## Next Steps After Setup

1. ✅ Database is set up
2. Start backend: `npm run dev`
3. Start frontend: `cd ../frontend && npm run dev`
4. Visit: http://localhost:3000

