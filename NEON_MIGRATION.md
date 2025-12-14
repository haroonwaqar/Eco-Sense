# 🚀 Migration to Neon Database

This document summarizes the migration from Supabase to Neon database.

## Why Neon?

✅ **Better Connection Reliability** - Neon has more stable connections  
✅ **Serverless Architecture** - Auto-scales and pauses when idle (saves costs)  
✅ **Free Tier** - Generous free tier with 0.5 GB storage  
✅ **Easy Setup** - Simple connection string, no complex configuration  
✅ **Database Branching** - Create branches for testing (like Git)  
✅ **Fast Performance** - Low latency, global distribution  

## Quick Setup

1. **Create Neon Account**: Go to [neon.tech](https://neon.tech) and sign up
2. **Create Project**: Click "New Project" and choose a region
3. **Copy Connection String**: From the Neon dashboard
4. **Update .env**: Add to `backend/.env`:
   ```env
   DATABASE_URL="postgresql://neondb_owner:YOUR_PASSWORD@ep-xxxx-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
   ```
5. **Run Setup**: 
   ```bash
   cd backend
   npm run create-db
   npm run prisma:migrate
   ```

## Important Notes

### Connection String Format

Neon requires SSL, so always include `?sslmode=require&channel_binding=require`:
```
postgresql://neondb_owner:YOUR_PASSWORD@ep-xxxx-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

### Auto-Pause Feature

Neon automatically pauses databases when idle. The first connection after pause takes 2-3 seconds to resume. This is normal and saves costs.

### Pooled vs Direct Connection

- **Direct**: For development (`ep-xxx-xxx.region.aws.neon.tech`)
- **Pooled**: For production (`ep-xxx-xxx-pooler.region.aws.neon.tech`)

Use pooled connection for Railway/production deployments.

## Files Updated

- ✅ `backend/NEON_SETUP.md` - Complete Neon setup guide
- ✅ `backend/DATABASE_SETUP.md` - Updated with Neon as Option 1
- ✅ `backend/RAILWAY_DEPLOY.md` - Updated for Neon
- ✅ `README.md` - Updated references
- ✅ `backend/server.js` - Updated error messages
- ✅ `backend/test-connection.js` - Updated connection help
- ✅ `backend/create-database.js` - Added Neon detection
- ✅ `API_KEYS_SETUP.md` - Updated database reference

## Migration Steps

If you have existing data in Supabase:

1. **Export from Supabase**:
   ```bash
   pg_dump "your-supabase-connection-string" > backup.sql
   ```

2. **Import to Neon**:
   ```bash
   psql "your-neon-connection-string" < backup.sql
   ```

3. **Update Connection String** in `.env`

4. **Test Connection**:
   ```bash
   npm run test:connection
   ```

## Troubleshooting

### Connection Timeout
- **Cause**: Database auto-paused
- **Fix**: Wait 2-3 seconds for first connection (auto-resume)

### SSL Required Error
- **Cause**: Missing `sslmode=require` or `channel_binding=require`
- **Fix**: Add `?sslmode=require&channel_binding=require` to connection string

### Authentication Failed
- **Cause**: Wrong password
- **Fix**: Reset password in Neon dashboard and copy new connection string

## Support

- **Neon Docs**: https://neon.tech/docs
- **Neon Dashboard**: https://console.neon.tech
- **Setup Guide**: See `backend/NEON_SETUP.md`

---

**Status**: ✅ Migration complete - All references updated to Neon

