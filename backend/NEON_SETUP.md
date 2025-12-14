# 🚀 Neon Database Setup

Neon provides a serverless PostgreSQL database that's perfect for development and production! It's free, fast, and easy to set up.

## Why Neon?

✅ **Free tier** - Generous free tier perfect for development and small projects  
✅ **Serverless** - Auto-scales and pauses when not in use (saves costs)  
✅ **Fast** - Low latency, global distribution  
✅ **Easy setup** - Simple connection string, no complex configuration  
✅ **Branching** - Create database branches for testing (like Git branches)  
✅ **Automatic backups** - Your data is safe  

## Step 1: Create Neon Account

1. Go to [neon.tech](https://neon.tech)
2. Sign up for a free account (GitHub, Google, or email)
3. You'll be taken to the Neon dashboard

## Step 2: Create a New Project

1. Click **"New Project"** button
2. Fill in:
   - **Name**: EcoSense (or any name)
   - **Region**: Choose closest to you (lower latency)
   - **PostgreSQL version**: 15 or 16 (both work fine)
3. Click **"Create Project"**

## Step 3: Get Connection String

1. In your Neon project dashboard, you'll see a **Connection string** section
2. Click **"Copy"** to copy the connection string
3. It looks like:
   ```
   postgresql://neondb_owner:YOUR_PASSWORD@ep-xxxx-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require&channel_binding=require
   ```

**Important**: 
- Neon requires SSL mode (`sslmode=require`)
- For production, use the pooled connection (has `-pooler` in hostname)
- The connection string may include `channel_binding=require` for additional security

## Step 4: Update .env File

Open `backend/.env` and add/update the `DATABASE_URL`:

```env
DATABASE_URL="postgresql://neondb_owner:YOUR_PASSWORD@ep-xxxx-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
```

**Note**: 
- Replace `YOUR_PASSWORD` with your actual Neon database password
- Replace the hostname with your actual Neon endpoint
- Use the pooled connection string (with `-pooler`) for better performance

## Step 5: Run Database Setup

```bash
cd backend
npm run create-db
```

This will:
- Test the database connection
- Create the database tables
- Run Prisma migrations
- Set up everything automatically

## Step 6: Verify Setup

```bash
npm run setup-database
```

You should see: ✅ Database setup complete!

Or test the connection:
```bash
npm run test:connection
```

## Connection String Formats

Neon provides different connection strings:

### Direct Connection (For Development)
```
postgresql://neondb_owner:YOUR_PASSWORD@ep-xxxx-xxxx.region.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

### Pooled Connection (Recommended for Production)
```
postgresql://neondb_owner:YOUR_PASSWORD@ep-xxxx-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

**For Railway/Production**: Always use the pooled connection string (it has `-pooler` in the hostname). This provides better connection management and performance.

## Neon Dashboard Features

### SQL Editor
- Run SQL queries directly in the Neon dashboard
- View table data
- Execute migrations manually if needed

### Branches
- Create database branches for testing
- Perfect for feature development
- Merge branches when ready

### Monitoring
- View query performance
- Monitor connection usage
- Check database size

## Troubleshooting

### Connection Timeout
- **Cause**: Database might be paused (serverless auto-pause)
- **Fix**: Make a request to the database - it will auto-resume in a few seconds
- **Note**: First connection after pause takes 2-3 seconds

### SSL Required Error
- **Cause**: Missing `sslmode=require` in connection string
- **Fix**: Add `?sslmode=require&channel_binding=require` to your connection string
- **Example**: `postgresql://.../neondb?sslmode=require&channel_binding=require`

### Authentication Failed
- **Cause**: Wrong password or username
- **Fix**: 
  1. Go to Neon dashboard → Settings → Connection Details
  2. Reset password if needed
  3. Copy the new connection string

### Database Not Found
- **Cause**: Wrong database name in connection string
- **Fix**: Neon creates a default database called `neondb` - use that name

### Connection Pool Exhausted
- **Cause**: Too many concurrent connections
- **Fix**: Use the pooled connection string (with `-pooler` in hostname)

## Free Tier Limits

Neon's free tier includes:
- ✅ 0.5 GB storage
- ✅ Unlimited projects
- ✅ Database branching
- ✅ Automatic backups
- ✅ 1 compute unit (sufficient for development)

**For production**: Consider upgrading to paid tier for more storage and compute.

## Security Note

⚠️ **Never commit your `.env` file to Git!** It contains your database password.

Make sure `.env` is in your `.gitignore` file.

## Next Steps

1. ✅ Database is set up
2. ✅ Run migrations: `npm run prisma:migrate`
3. ✅ Start your server: `npm run dev`
4. ✅ Test the connection: `npm run test:connection`

## Migration from Supabase

If you were using Supabase before:

1. **Export your data** (if needed):
   ```bash
   # Using pg_dump
   pg_dump "your-supabase-connection-string" > backup.sql
   ```

2. **Import to Neon**:
   ```bash
   psql "your-neon-connection-string" < backup.sql
   ```

3. **Update connection string** in `.env`

4. **Test the connection**

That's it! Neon is now your database provider. 🎉

