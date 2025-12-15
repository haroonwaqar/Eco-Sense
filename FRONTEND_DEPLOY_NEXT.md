# 🚀 Frontend Deployment - Next Steps

Your backend is live at: **https://ecosense-production-6569.up.railway.app**

Now let's deploy the frontend to Vercel!

## ✅ Step 1: Verify Backend is Working

Your backend is already working! ✅
- Health check: https://ecosense-production-6569.up.railway.app/health ✅
- Test API: https://ecosense-production-6569.up.railway.app/api/environment?city=Lahore

## 🚀 Step 2: Deploy Frontend to Vercel

### Quick Steps:

1. **Go to Vercel**
   - Visit [vercel.com](https://vercel.com)
   - Sign in (or create account with GitHub)

2. **Create New Project**
   - Click **"New Project"** or **"Add New..."**
   - Select **"Import Git Repository"**
   - Choose your EcoSense GitHub repository

3. **Configure Project**
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: Set to `frontend/`
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)
   - **Install Command**: `npm install` (default)

4. **Add Environment Variable**
   - Click **"Environment Variables"**
   - Add new variable:
     - **Name**: `NEXT_PUBLIC_API_URL`
     - **Value**: `https://ecosense-production-6569.up.railway.app`
   - Make sure it's enabled for **Production**, **Preview**, and **Development**

5. **Deploy**
   - Click **"Deploy"**
   - Wait for build to complete (2-3 minutes)
   - Vercel will provide a URL like: `https://your-app.vercel.app`

## ✅ Step 3: Update CORS in Railway

After frontend is deployed, update CORS:

1. **Go to Railway Dashboard**
   - Visit [railway.app](https://railway.app)
   - Select your EcoSense project
   - Click on your service

2. **Add Environment Variable**
   - Go to **Variables** tab
   - Add new variable:
     - **Name**: `ALLOWED_ORIGINS`
     - **Value**: `https://your-frontend.vercel.app`
   - Replace with your actual Vercel URL

3. **Redeploy** (if needed)
   - Railway may auto-redeploy
   - Or manually trigger redeploy

## ✅ Step 4: Test Everything

1. **Visit Your Frontend**
   - Open your Vercel URL
   - Dashboard should load

2. **Test Features**
   - [ ] Dashboard shows data
   - [ ] Navigation works
   - [ ] History page works
   - [ ] Alerts page works
   - [ ] Chatbot works (if enabled)
   - [ ] No CORS errors in browser console

3. **Check Browser Console**
   - Open Developer Tools (F12)
   - Check Console tab for errors
   - Check Network tab for API calls

## 🔧 Troubleshooting

### Frontend Can't Connect to Backend

**Problem**: API calls fail
**Solution**:
- Verify `NEXT_PUBLIC_API_URL` is set correctly in Vercel
- Check CORS is configured in Railway
- Test backend URL directly in browser

### CORS Errors

**Problem**: Browser shows CORS errors
**Solution**:
- Add frontend URL to `ALLOWED_ORIGINS` in Railway
- Redeploy backend
- Clear browser cache

### Build Fails

**Problem**: Vercel build fails
**Solution**:
- Check build logs in Vercel
- Verify `package.json` is correct
- Check for TypeScript errors

## 📝 Environment Variables Summary

### Vercel (Frontend)
```env
NEXT_PUBLIC_API_URL=https://ecosense-production-6569.up.railway.app
```

### Railway (Backend) - After Frontend Deploy
```env
ALLOWED_ORIGINS=https://your-frontend.vercel.app
```

## 🎉 You're Almost Done!

Once frontend is deployed:
- ✅ Backend: https://ecosense-production-6569.up.railway.app
- ✅ Frontend: https://your-app.vercel.app
- ✅ Full stack application live!

## 📚 Next Steps After Deployment

1. Test all features end-to-end
2. Set up monitoring (optional)
3. Configure custom domain (optional)
4. Share your app!

---

**Your Backend URL:** https://ecosense-production-6569.up.railway.app

**Next:** Deploy frontend to Vercel using the steps above!

