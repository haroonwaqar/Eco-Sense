# 🚂 Railway Deployment - Step by Step

Complete guide to deploy EcoSense backend to Railway.

## 📋 Prerequisites

Before starting, make sure you have:
- ✅ GitHub account
- ✅ Railway account (sign up at [railway.app](https://railway.app))
- ✅ Neon database connection string (pooled)
- ✅ OpenWeather API key
- ✅ Code pushed to GitHub repository

## 🚀 Step-by-Step Deployment

### Step 1: Prepare Your Code

1. **Ensure code is on GitHub**
   ```bash
   git add .
   git commit -m "Ready for Railway deployment"
   git push origin main
   ```

2. **Verify these files exist:**
   - ✅ `backend/railway.json`
   - ✅ `backend/Procfile`
   - ✅ `backend/package.json`
   - ✅ `backend/server.js`

### Step 2: Create Railway Project

1. **Go to Railway Dashboard**
   - Visit [railway.app](https://railway.app)
   - Sign in or create account

2. **Create New Project**
   - Click **"New Project"** button
   - Select **"Deploy from GitHub repo"**
   - Authorize Railway to access your GitHub (if first time)

3. **Select Repository**
   - Choose your EcoSense repository
   - Railway will detect it's a Node.js project

### Step 3: Configure Service

1. **Set Root Directory**
   - In Railway dashboard, go to your service
   - Click **Settings** tab
   - Under **"Root Directory"**, set to: `backend`
   - This tells Railway where your `package.json` is

2. **Verify Build Settings**
   - Railway should auto-detect:
     - **Build Command**: `npm install && npm run prisma:generate`
     - **Start Command**: `npm start`
   - These are configured in `railway.json`

### Step 4: Set Environment Variables

Go to your service → **Variables** tab → Add these:

#### Required Variables

```env
# Database (Neon - use POOLED connection string)
DATABASE_URL=postgresql://neondb_owner:YOUR_PASSWORD@ep-xxx-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require&channel_binding=require

# Server
PORT=5000
NODE_ENV=production

# API Keys
OPENWEATHER_API_KEY=your_openweather_api_key_here
AQICN_API_KEY=demo

# Configuration
CITIES=Lahore,Karachi,Islamabad
```

#### Optional Variables

```env
# CORS (add your frontend URL after deploying frontend)
ALLOWED_ORIGINS=https://your-frontend.vercel.app

# Chatbot (set to false to disable in production)
ENABLE_CHATBOT=false
ECOSENSE_API_URL=https://your-backend.railway.app
```

**Important Notes:**
- Use the **pooled** Neon connection string (has `-pooler` in hostname)
- Replace `YOUR_PASSWORD` with your actual Neon password
- Get OpenWeather API key from [openweathermap.org/api](https://openweathermap.org/api)

### Step 5: Deploy

1. **Railway will automatically:**
   - Install dependencies (`npm install`)
   - Generate Prisma Client (`npm run prisma:generate`)
   - Start the server (`npm start`)

2. **Watch the Build Logs**
   - Click on your service
   - Go to **Deployments** tab
   - Watch the build process
   - Wait for "Deploy successful" message

3. **Get Your URL**
   - Railway provides a URL like: `https://your-app.railway.app`
   - Copy this URL - you'll need it for frontend

### Step 6: Run Database Migrations

After first deployment, run migrations:

**Option A: Via Railway Dashboard**
1. Go to your service → **Deployments** tab
2. Click **"..."** on latest deployment
3. Select **"Run Command"**
4. Enter: `npm run prisma:migrate`
5. Click **Run**

**Option B: Via Railway CLI**
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Link to your project
railway link

# Run migration
railway run npm run prisma:migrate
```

### Step 7: Verify Deployment

1. **Test Health Endpoint**
   ```
   https://your-app.railway.app/health
   ```
   Should return: `{"status":"ok","message":"Eco Sense API is running"}`

2. **Test API Endpoint**
   ```
   https://your-app.railway.app/api/environment?city=Lahore
   ```
   Should return environmental data

3. **Check Logs**
   - Go to Railway dashboard → Your service → **Logs**
   - Look for any errors or warnings
   - Should see: "Server running on port 5000"

## 🔧 Configuration Details

### Railway Configuration Files

**`backend/railway.json`** (already created):
```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS",
    "buildCommand": "npm install && npm run prisma:generate"
  },
  "deploy": {
    "startCommand": "npm start",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

**`backend/Procfile`** (already created):
```
web: npm start
```

### Build Process

Railway will:
1. Install Node.js dependencies
2. Run `npm run prisma:generate` (generates Prisma Client)
3. Start server with `npm start` (runs `node server.js`)

### Port Configuration

- Railway automatically sets `PORT` environment variable
- Your server uses: `process.env.PORT || 5000`
- No manual port configuration needed

## 🐛 Troubleshooting

### Build Fails

**Problem**: Build fails during `npm install`
- **Solution**: Check Railway logs for specific error
- Check if `package.json` is valid
- Verify Node.js version (Railway uses latest LTS)

**Problem**: Prisma generation fails
- **Solution**: Check `prisma/schema.prisma` is valid
- Verify `DATABASE_URL` is set correctly

### Server Won't Start

**Problem**: Server crashes on startup
- **Solution**: Check Railway logs
- Verify all environment variables are set
- Check if port is available (Railway handles this)

**Problem**: Database connection fails
- **Solution**: 
  - Verify `DATABASE_URL` is correct
  - Use **pooled** connection string (has `-pooler`)
  - Check Neon database is active (may auto-pause)
  - Test connection: `npm run test:connection`

### API Returns Errors

**Problem**: `/health` returns 500
- **Solution**: Check Railway logs for errors
- Verify database connection
- Check if migrations ran successfully

**Problem**: API returns 503 for `/api/chat`
- **Solution**: This is expected - chatbot is disabled in production
- Set `ENABLE_CHATBOT=true` if you want to enable it

### Database Migration Issues

**Problem**: Migrations fail
- **Solution**: 
  - Run manually: `railway run npm run prisma:migrate`
  - Check Prisma schema is up to date
  - Verify database permissions

## 📝 Post-Deployment Checklist

After successful deployment:

- [ ] Health endpoint works: `/health`
- [ ] API endpoint works: `/api/environment?city=Lahore`
- [ ] Database migrations completed
- [ ] Logs show no errors
- [ ] Scheduled jobs are running (check logs for cron messages)
- [ ] Copy Railway URL for frontend configuration

## 🔗 Next Steps

After backend is deployed:

1. **Deploy Frontend to Vercel**
   - Use Railway URL in `NEXT_PUBLIC_API_URL`
   - See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)

2. **Update CORS**
   - Add frontend URL to `ALLOWED_ORIGINS` in Railway
   - Redeploy if needed

3. **Test End-to-End**
   - Visit frontend
   - Test all features
   - Verify data flows correctly

## 💡 Pro Tips

1. **Use Railway CLI** for easier management
2. **Monitor Logs** regularly for issues
3. **Set up Alerts** in Railway dashboard
4. **Use Custom Domain** (Railway provides free subdomain)
5. **Enable Auto-Deploy** from GitHub (default)

## 🆘 Need Help?

- **Railway Docs**: https://docs.railway.app
- **Railway Discord**: https://discord.gg/railway
- **Check Logs**: Railway dashboard → Your service → Logs
- **Support**: Railway dashboard → Help & Support

---

**🎉 Your backend is now live on Railway!**

Your API URL: `https://your-app.railway.app`

Use this URL in your frontend's `NEXT_PUBLIC_API_URL` environment variable.

