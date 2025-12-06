# Database Setup Guide

## Option 1: Using PostgreSQL (Recommended)

### Step 1: Install PostgreSQL
- **Windows**: Download from [postgresql.org](https://www.postgresql.org/download/windows/)
- **macOS**: `brew install postgresql` or download from postgresql.org
- **Linux**: `sudo apt-get install postgresql` (Ubuntu/Debian)

### Step 2: Create Database

Open PostgreSQL command line (psql) or pgAdmin and run:

```sql
CREATE DATABASE ecosense;
```

Or using command line:
```bash
createdb ecosense
```

### Step 3: Configure Connection String

Create a `.env` file in the `backend/` directory:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/ecosense?schema=public"
```

Replace:
- `username` with your PostgreSQL username (default: `postgres`)
- `password` with your PostgreSQL password
- `localhost:5432` if your PostgreSQL is on a different host/port

### Step 4: Run Migrations

```bash
cd backend
npm run prisma:migrate
```

This will:
- Create the `EnvironmentalData` table
- Set up indexes
- Generate Prisma Client

### Step 5: Verify Setup

```bash
npm run setup-database
```

Or test manually:
```bash
npm run prisma:studio
```

---

## Option 2: Using SQLite (Quick Start - Development Only)

If you want to quickly test without PostgreSQL, you can use SQLite:

### Step 1: Update Prisma Schema

Edit `backend/prisma/schema.prisma`:

```prisma
datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}
```

### Step 2: Run Migrations

```bash
cd backend
npm run prisma:migrate
```

### Step 3: Update .env

```env
DATABASE_URL="file:./dev.db"
```

**Note**: SQLite is for development only. Use PostgreSQL for production.

---

## Option 3: Using Docker (Easiest)

### Step 1: Run PostgreSQL Container

```bash
docker run --name ecosense-db \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ecosense \
  -p 5432:5432 \
  -d postgres:15
```

### Step 2: Configure .env

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ecosense?schema=public"
```

### Step 3: Run Migrations

```bash
cd backend
npm run prisma:migrate
```

---

## Troubleshooting

### Connection Refused
- Ensure PostgreSQL is running: `pg_isready` or check services
- Verify port 5432 is not blocked by firewall

### Authentication Failed
- Check username/password in DATABASE_URL
- Verify PostgreSQL authentication settings in `pg_hba.conf`

### Database Does Not Exist
- Create it: `CREATE DATABASE ecosense;`
- Or use: `createdb ecosense`

### Prisma Client Not Generated
```bash
npm run prisma:generate
```

### Reset Database (Development Only)
```bash
npm run prisma:migrate reset
```

---

## Quick Commands Reference

```bash
# Generate Prisma Client
npm run prisma:generate

# Create and run migrations
npm run prisma:migrate

# Open Prisma Studio (Database GUI)
npm run prisma:studio

# Test database connection
node setup-database.js
```

