# 🚀 EcoSense Deployment Guide

Complete guide to deploy EcoSense to production.

## 📋 Deployment Overview

EcoSense consists of three main components:
1. **Backend API** (Node.js/Express) - Deploy to Railway
2. **Frontend** (Next.js) - Deploy to Vercel
3. **Chatbot** (Python/FastAPI) - Runs alongside backend or separately
4. **Database** (Neon PostgreSQL) - Already set up

## 🎯 Quick Deployment Checklist

- [ ] Backend deployed to Railway
- [ ] Frontend deployed to Vercel
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] API keys configured
- [ ] Health checks passing
- [ ] Frontend connected to backend
- [ ] Chatbot working (if enabled)

---

## Part 1: Backend Deployment (Railway)

### Prerequisites

1. **Railway Account**: Sign up at [railway.app](https://railway.app)
2. **GitHub Repository**: Push your code to GitHub
3. **Neon Database**: Already set up (connection string ready)
4. **API Keys**: 
   - OpenWeather API key
   - AQICN API key (optional, demo works)

### Step 1: Deploy to Railway

#### Option A: Via Railway Dashboard (Recommended)

1. **Go to Railway Dashboard**
   - Visit [railway.app](https://railway.app)
   - Click "New Project"
   - Select "Deploy from GitHub repo"

2. **Connect Repository**
   - Select your GitHub repository
   - Choose branch (usually `main` or `master`)
   - Railway will auto-detect Node.js

3. **Configure Service**
   - **Root Directory**: Set to `backend/`
   - Railway will detect `package.json` and `Procfile`

4. **Set Environment Variables**
   Go to your service → Variables tab and add:

   ```env
   # Database (Neon)
   DATABASE_URL=postgresql://neondb_owner:YOUR_PASSWORD@ep-xxx-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require&channel_binding=require
   
   # Server
   PORT=5000
   NODE_ENV=production
   
   # API Keys
   OPENWEATHER_API_KEY=your_openweather_api_key_here
   AQICN_API_KEY=demo
   
   # Configuration
   CITIES=Lahore,Karachi,Islamabad
   
   # Chatbot (optional - set to false to disable in production)
   ENABLE_CHATBOT=false
   ECOSENSE_API_URL=https://your-backend-url.railway.app
   ```

   **Important**: 
   - Use the **pooled** Neon connection string (has `-pooler` in hostname)
   - Replace `YOUR_PASSWORD` with your actual Neon password
   - Get your OpenWeather API key from [openweathermap.org](https://openweathermap.org/api)

5. **Deploy**
   - Railway will automatically build and deploy
   - Watch build logs for errors
   - Once deployed, Railway provides a URL like: `https://your-app.railway.app`

#### Option B: Via Railway CLI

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
railway variables set OPENWEATHER_API_KEY="your_key"
railway variables set AQICN_API_KEY="demo"
railway variables set CITIES="Lahore,Karachi,Islamabad"

# Deploy
railway up
```

### Step 2: Run Database Migrations

After deployment, run Prisma migrations:

```bash
# Via Railway CLI
railway run npm run prisma:migrate

# Or via Railway Dashboard
# Go to your service → Deployments → Run Command
# Command: npm run prisma:migrate
```

### Step 3: Verify Backend Deployment

1. **Check Health Endpoint**
   ```
   https://your-app.railway.app/health
   ```
   Should return: `{"status":"ok","message":"Eco Sense API is running"}`

2. **Test API Endpoint**
   ```
   https://your-app.railway.app/api/environment?city=Lahore
   ```
   Should return environmental data for Lahore

3. **Check Logs**
   - Go to Railway dashboard → Your service → Logs
   - Look for any errors or warnings

### Step 4: Configure Custom Domain (Optional)

1. Go to Railway dashboard → Your service → Settings
2. Click "Generate Domain" or add custom domain
3. Update CORS settings in `backend/server.js` if needed

---

## Part 2: Frontend Deployment (Vercel)

### Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **GitHub Repository**: Same repo as backend

### Step 1: Deploy to Vercel

1. **Import Project**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository

2. **Configure Project**
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `frontend/`
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)

3. **Set Environment Variables**
   Go to Project Settings → Environment Variables:

   ```env
   NEXT_PUBLIC_API_URL=https://your-backend-url.railway.app
   ```

   **Important**: 
   - Replace with your actual Railway backend URL
   - `NEXT_PUBLIC_` prefix makes it available in browser

4. **Deploy**
   - Click "Deploy"
   - Vercel will build and deploy automatically
   - You'll get a URL like: `https://your-app.vercel.app`

### Step 2: Verify Frontend Deployment

1. **Visit Your Site**
   - Open `https://your-app.vercel.app`
   - Check if dashboard loads

2. **Test Features**
   - [ ] Dashboard displays data
   - [ ] Navigation works
   - [ ] API calls succeed (check browser console)
   - [ ] Chatbot works (if enabled)

### Step 3: Configure Custom Domain (Optional)

1. Go to Vercel dashboard → Your project → Settings → Domains
2. Add your custom domain
3. Follow DNS configuration instructions

---

## Part 3: Chatbot Deployment (Optional)

The chatbot can run in two ways:

### Option A: Disabled in Production (Recommended)

The chatbot is disabled by default in production. The backend will return 503 for chat endpoints.

**To enable:**
1. Set `ENABLE_CHATBOT=true` in Railway environment variables
2. Deploy Python chatbot separately (see Option B)

### Option B: Deploy Chatbot Separately

Deploy the Python chatbot to a separate service:

1. **Railway Python Service**
   - Create new service in Railway
   - Set root directory to `Chatbot/backend/`
   - Add environment variables:
     ```env
     ECOSENSE_API_URL=https://your-backend-url.railway.app
     OPENWEATHER_API_KEY=your_key
     PORT=8001
     ```
   - Railway will auto-detect Python and install dependencies

2. **Update Backend**
   - Set `CHATBOT_URL` in backend environment variables
   - Point to your chatbot service URL

---

## Part 4: Post-Deployment Configuration

### 1. Update CORS Settings

If frontend and backend are on different domains, update CORS in `backend/server.js`:

```javascript
app.use(cors({
  origin: [
    'https://your-frontend.vercel.app',
    'http://localhost:3000' // Keep for local dev
  ],
  credentials: true
}));
```

### 2. Configure Scheduled Jobs

The backend has cron jobs for data collection. They run automatically on Railway.

**Verify they're running:**
- Check Railway logs for cron job messages
- Look for: "Data collection job started"

### 3. Set Up Monitoring

**Railway:**
- Enable deployment notifications
- Set up alerts for deployment failures

**Vercel:**
- Enable analytics
- Set up error tracking

### 4. Database Maintenance

**Neon Auto-Pause:**
- Neon databases auto-pause after inactivity
- First connection after pause may take a few seconds
- Consider upgrading if you need 24/7 availability

**Backup:**
- Neon provides automatic backups
- Configure backup retention in Neon dashboard

---

## Part 5: Testing Deployment

### Backend Tests

```bash
# Health check
curl https://your-backend.railway.app/health

# Get environmental data
curl https://your-backend.railway.app/api/environment?city=Lahore

# Get alerts
curl https://your-backend.railway.app/api/alerts?city=Lahore
```

### Frontend Tests

1. **Dashboard**
   - Visit `https://your-frontend.vercel.app`
   - Check if data loads

2. **History Page**
   - Navigate to `/history`
   - Check if charts render

3. **Alerts Page**
   - Navigate to `/alerts`
   - Check if alerts display

4. **Chat Page**
   - Navigate to `/chat`
   - Test chatbot (if enabled)

5. **Feedback Page**
   - Navigate to `/feedback`
   - Submit test feedback

### End-to-End Tests

1. **Data Flow**
   - [ ] Backend fetches data from APIs
   - [ ] Data is stored in database
   - [ ] Frontend displays data correctly

2. **Alerts**
   - [ ] Alerts are created for hazardous conditions
   - [ ] Alerts appear in frontend
   - [ ] Alerts can be acknowledged

3. **Historical Data**
   - [ ] Historical data is accessible
   - [ ] Charts render correctly
   - [ ] CSV export works

---

## Part 6: Troubleshooting

### Backend Issues

**Build Fails:**
- Check Railway build logs
- Verify `package.json` scripts are correct
- Ensure Prisma schema is valid

**Database Connection Fails:**
- Verify `DATABASE_URL` is correct
- Check Neon database is active (may auto-pause)
- Use pooled connection string
- Test connection: `npm run test:connection`

**API Returns 503:**
- Check if chatbot endpoints are being called (disabled in production)
- Verify all environment variables are set
- Check Railway logs for errors

### Frontend Issues

**API Calls Fail:**
- Verify `NEXT_PUBLIC_API_URL` is set correctly
- Check CORS settings in backend
- Check browser console for errors

**Build Fails:**
- Check Vercel build logs
- Verify all dependencies are in `package.json`
- Check for TypeScript errors

**Data Not Loading:**
- Check browser network tab
- Verify backend is accessible
- Check API endpoint URLs

### Database Issues

**Migrations Fail:**
- Run migrations manually: `railway run npm run prisma:migrate`
- Check Prisma schema is up to date
- Verify database permissions

**Connection Timeouts:**
- Neon databases auto-pause - first connection may be slow
- Use pooled connection string
- Consider upgrading Neon plan

---

## Part 7: Environment Variables Reference

### Backend (Railway)

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | Neon connection string (pooled) | `postgresql://...pooler...` |
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `production` |
| `OPENWEATHER_API_KEY` | OpenWeather API key | Your key |
| `AQICN_API_KEY` | AQICN API key | `demo` or your key |
| `CITIES` | Cities to monitor | `Lahore,Karachi,Islamabad` |
| `ENABLE_CHATBOT` | Enable chatbot | `false` |
| `ECOSENSE_API_URL` | Backend URL for chatbot | `https://...railway.app` |

### Frontend (Vercel)

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `https://...railway.app` |

### Chatbot (If deployed separately)

| Variable | Description | Example |
|----------|-------------|---------|
| `ECOSENSE_API_URL` | Backend API URL | `https://...railway.app` |
| `OPENWEATHER_API_KEY` | OpenWeather API key | Your key |
| `PORT` | Chatbot port | `8001` |

---

## Part 8: Production Best Practices

### Security

- ✅ Never commit `.env` files
- ✅ Use environment variables for all secrets
- ✅ Enable HTTPS (Railway/Vercel do this automatically)
- ✅ Use CORS to restrict frontend origins
- ✅ Regularly rotate API keys

### Performance

- ✅ Use Neon pooled connections
- ✅ Enable database connection pooling
- ✅ Cache API responses where appropriate
- ✅ Optimize images and assets
- ✅ Use CDN for static assets (Vercel does this)

### Monitoring

- ✅ Set up error tracking (Sentry, etc.)
- ✅ Monitor API response times
- ✅ Track database query performance
- ✅ Set up uptime monitoring
- ✅ Configure alerts for failures

### Maintenance

- ✅ Keep dependencies updated
- ✅ Run database migrations regularly
- ✅ Monitor database size
- ✅ Review and optimize queries
- ✅ Backup database regularly

---

## Part 9: Next Steps

After successful deployment:

1. ✅ **Test all features** end-to-end
2. ✅ **Set up monitoring** and alerts
3. ✅ **Configure custom domains** (optional)
4. ✅ **Set up CI/CD** (automatic with Railway/Vercel)
5. ✅ **Document your deployment** for your team
6. ✅ **Set up staging environment** (optional)

---

## Support & Resources

- **Railway Docs**: https://docs.railway.app
- **Vercel Docs**: https://vercel.com/docs
- **Neon Docs**: https://neon.tech/docs
- **Prisma Docs**: https://www.prisma.io/docs
- **Next.js Docs**: https://nextjs.org/docs

---

## Quick Reference

### Backend URL
```
https://your-backend.railway.app
```

### Frontend URL
```
https://your-frontend.vercel.app
```

### Health Check
```
https://your-backend.railway.app/health
```

### API Endpoint
```
https://your-backend.railway.app/api/environment?city=Lahore
```

---

**🎉 Congratulations! Your EcoSense platform is now deployed!**

