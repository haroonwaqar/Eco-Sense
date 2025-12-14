# 🚂 Railway Deployment Guide

Deploy your EcoSense backend to Railway with Neon database.

## Prerequisites

1. **Railway Account**: Sign up at [railway.app](https://railway.app)
2. **Neon Database**: Your database should be set up and active (see [NEON_SETUP.md](./NEON_SETUP.md))
3. **GitHub Repository**: Your code should be in a GitHub repo

## Step 1: Prepare Your Code

✅ Configuration files are already created:
- `railway.json` - Railway build configuration
- `Procfile` - Process file for Railway
- `package.json` - Updated with build scripts

## Step 2: Deploy to Railway

### Option A: Deploy via Railway Dashboard

1. **Go to Railway Dashboard**
   - Visit [railway.app](https://railway.app)
   - Click "New Project"
   - Select "Deploy from GitHub repo"

2. **Connect Your Repository**
   - Select your GitHub repository
   - Choose the branch (usually `main` or `master`)
   - Railway will detect it's a Node.js project

3. **Configure the Service**
   - Railway will auto-detect the root directory
   - **Important**: Set the root directory to `backend/`
   - Or create a `railway.toml` in the root if deploying from root

4. **Set Environment Variables**
   - Go to your service → Variables tab
   - Add these variables:

   ```
   DATABASE_URL=postgresql://neondb_owner:YOUR_PASSWORD@ep-xxxx-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require&channel_binding=require
   PORT=5000
   NODE_ENV=production
   OPENWEATHER_API_KEY=your_openweather_api_key
   AQICN_API_KEY=demo
   CITIES=Lahore,Karachi,Islamabad
   ```

   **Important**: Replace with your actual Neon connection string from the Neon dashboard!

5. **Deploy**
   - Railway will automatically build and deploy
   - Watch the build logs for any errors
   - Once deployed, Railway will provide a URL like: `https://your-app.railway.app`

### Option B: Deploy via Railway CLI

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Link to existing project (or create new)
railway link

# Set environment variables
railway variables set DATABASE_URL="your_neon_connection_string"
railway variables set NODE_ENV=production
railway variables set PORT=5000

# Deploy
railway up
```

## Step 3: Run Database Migrations

After deployment, run Prisma migrations:

```bash
# Via Railway CLI
railway run npm run prisma:migrate

# Or via Railway dashboard
# Go to your service → Deployments → Run Command
# Command: npm run prisma:migrate
```

## Step 4: Verify Deployment

1. **Check Health Endpoint**
   ```
   https://your-app.railway.app/health
   ```
   Should return: `{"status":"ok","message":"Eco Sense API is running"}`

2. **Test API Endpoints**
   ```
   https://your-app.railway.app/api/environment?city=Lahore
   ```

## Step 5: Update Frontend

Update your frontend `.env.local` or environment variables:

```env
NEXT_PUBLIC_API_URL=https://your-app.railway.app
```

## Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | Neon connection string (use pooled) | `postgresql://neondb_owner:YOUR_PASSWORD@ep-xxx-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require&channel_binding=require` |
| `PORT` | Server port (Railway sets this automatically) | `5000` |
| `NODE_ENV` | Environment | `production` |
| `OPENWEATHER_API_KEY` | OpenWeather API key | Your key |
| `AQICN_API_KEY` | AQICN API key | `demo` or your key |
| `CITIES` | Cities to monitor | `Lahore,Karachi,Islamabad` |

## Important Notes

### Database Connection

- **Use Pooled Connection**: Always use the Neon pooled connection string for Railway (has `-pooler` in hostname)
- **Format**: `postgresql://neondb_owner:YOUR_PASSWORD@ep-xxx-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require&channel_binding=require`
- **SSL Required**: Neon requires SSL, so always include `?sslmode=require&channel_binding=require`
- **Never commit passwords**: Use Railway's environment variables

### Chatbot

- The Python chatbot is **disabled in production** on Railway
- Deploy chatbot separately or use a cloud AI service
- Chat endpoints will return 503 (Service Unavailable) in production

### Build Process

Railway will automatically:
1. Install dependencies (`npm install`)
2. Generate Prisma Client (`npm run postinstall` → `prisma generate`)
3. Start the server (`npm start`)

### Monitoring

- Check Railway dashboard for logs
- Set up alerts for deployment failures
- Monitor database connection health

## Troubleshooting

### Build Fails

- Check build logs in Railway dashboard
- Ensure `package.json` has correct scripts
- Verify Prisma schema is valid

### Database Connection Fails

- Verify `DATABASE_URL` is correct in Railway variables
- Check Neon database is active (may auto-pause if idle - first connection will resume it)
- Use pooler connection, not direct connection
- Test connection locally first: `npm run test:connection`

### Migrations Fail

- Run migrations manually: `railway run npm run prisma:migrate`
- Check Prisma schema is up to date
- Verify database permissions

### API Returns 503

- Check if chatbot endpoints are being called (disabled in production)
- Verify all environment variables are set
- Check Railway logs for errors

## Next Steps

1. ✅ Deploy backend to Railway
2. ✅ Run database migrations
3. ✅ Update frontend API URL
4. ✅ Deploy frontend (Vercel recommended)
5. ✅ Test end-to-end

## Support

- Railway Docs: https://docs.railway.app
- Neon Docs: https://neon.tech/docs
- Prisma Docs: https://www.prisma.io/docs
