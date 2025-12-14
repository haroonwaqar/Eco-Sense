# ⚡ Quick Deployment Guide

Fast-track deployment for EcoSense.

## 🎯 5-Minute Deployment

### Step 1: Backend to Railway (2 minutes)

1. **Go to Railway**: https://railway.app
2. **New Project** → **Deploy from GitHub**
3. **Select your repo** → **Set root directory to `backend/`**
4. **Add Environment Variables**:
   ```
   DATABASE_URL=your_neon_connection_string
   NODE_ENV=production
   PORT=5000
   OPENWEATHER_API_KEY=your_key
   AQICN_API_KEY=demo
   CITIES=Lahore,Karachi,Islamabad
   ```
5. **Deploy** → Wait for build
6. **Run Migration**: Service → Deployments → Run Command → `npm run prisma:migrate`

### Step 2: Frontend to Vercel (2 minutes)

1. **Go to Vercel**: https://vercel.com
2. **New Project** → **Import GitHub repo**
3. **Set root directory to `frontend/`**
4. **Add Environment Variable**:
   ```
   NEXT_PUBLIC_API_URL=https://your-backend.railway.app
   ```
5. **Deploy** → Done!

### Step 3: Test (1 minute)

1. Visit your Vercel URL
2. Check dashboard loads
3. Test API: `https://your-backend.railway.app/health`

## ✅ Done!

Your app is live at:
- **Frontend**: https://your-app.vercel.app
- **Backend**: https://your-backend.railway.app

## 🔧 Troubleshooting

**Backend not working?**
- Check Railway logs
- Verify DATABASE_URL is correct
- Run migrations: `railway run npm run prisma:migrate`

**Frontend not connecting?**
- Check NEXT_PUBLIC_API_URL is set
- Verify backend URL is correct
- Check browser console for errors

## 📚 Full Guide

See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for detailed instructions.

