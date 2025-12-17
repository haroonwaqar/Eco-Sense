# 🔧 Railway Python Installation Fix

## Problem
Railway logs show: `Error calling chatbot: Python is not installed or not found in PATH`

## Root Cause
Railway service root directory might be set to `backend/` instead of root, so `nixpacks.toml` isn't detected.

## Solution Steps

### Step 1: Check Railway Service Settings

1. Go to Railway Dashboard → Your Backend Service
2. Click **Settings** tab
3. Scroll to **Root Directory**
4. **IMPORTANT**: Should be empty or `/` (root), NOT `backend/`
5. If it says `backend/`, change it to empty/root
6. Save changes

### Step 2: Verify Files in Root Directory

Make sure these files exist in your repository root (not in `backend/`):
- ✅ `nixpacks.toml` - Python installation config
- ✅ `runtime.txt` - Python version specification
- ✅ `package.json` - Root package.json with postinstall script
- ✅ `Procfile` - Process file (optional)

### Step 3: Redeploy

After changing root directory:
1. Click **Deploy** or trigger a new deployment
2. Watch build logs carefully
3. Look for: `Installing Python 3.9...` or `nixpacks.toml detected`

### Step 4: Check Build Logs

Look for these in Railway build logs:
```
✅ Good signs:
- "Detected nixpacks.toml"
- "Installing Python 3.9"
- "pip install --user -r requirements.txt"
- "Python dependencies installed"

❌ Bad signs:
- "No build configuration found"
- "Using default Node.js buildpack"
- "Python not found"
```

### Step 5: Verify Python in Runtime Logs

After deployment, check runtime logs for:
```
✅ Python detected: python3
🤖 Chatbot: Integrated (Python: python3)
```

If you see:
```
⚠️  Python not found. Chatbot will be unavailable.
```
→ Python wasn't installed during build

## Alternative Solution: Manual Python Installation

If nixpacks.toml still doesn't work, you can:

1. **Use Railway's Build Command**:
   - Go to Railway Settings → Build
   - Set build command to:
   ```bash
   apt-get update && apt-get install -y python3 python3-pip && cd backend && npm install && npm run prisma:generate && cd ../Chatbot/backend && pip3 install --user -r requirements.txt
   ```

2. **Or use Railway's Environment Variables**:
   - Add buildpack: `heroku/python` (if Railway supports it)

## Quick Checklist

- [ ] Railway service root directory = root (not `backend/`)
- [ ] `nixpacks.toml` exists in root directory
- [ ] `runtime.txt` exists in root directory  
- [ ] Redeployed after changing root directory
- [ ] Build logs show Python installation
- [ ] Runtime logs show "✅ Python detected"

## Still Not Working?

1. Check Railway documentation: https://docs.railway.app
2. Try Railway Discord for support
3. Consider deploying chatbot as separate service with Python buildpack

