# 🔍 Railway Build Log Checklist

## What to Look For in Railway Build Logs

After deploying, check your Railway **Build Logs** (not runtime logs) for these indicators:

### ✅ Good Signs (Python is Installing):

```
Detected nixpacks.toml
Installing nix packages...
Installing python39...
Installing pip39...
📦 Installing Node.js dependencies...
🐍 Checking Python installation...
Python 3.9.x
📦 Installing Python dependencies...
Collecting transformers...
Installing collected packages...
✅ Build phase complete
🔍 Verifying Python installation...
✅ Python 3 found
✅ python3 command available
```

### ❌ Bad Signs (Python Not Installing):

```
No build configuration found
Using default Node.js buildpack
⚠️  Python not found - will try to install
⚠️  Python dependencies installation failed
❌ Python not found in PATH
❌ Python command not in PATH
```

## If You See Bad Signs:

### Problem 1: nixpacks.toml Not Detected

**Solution:**
1. Go to Railway → Your Service → Settings
2. Check **Root Directory** - should be empty or `/` (NOT `backend/`)
3. Verify `nixpacks.toml` exists in your GitHub repo root
4. Redeploy

### Problem 2: Python Installed But Not in PATH

**Solution:**
1. Python might be installed but not accessible
2. Check if Python is in `/nix/store/` (Nixpacks installation path)
3. We need to add Python to PATH in the start command

### Problem 3: Build Fails During Python Installation

**Solution:**
1. Check for specific error messages in build logs
2. Python dependencies might be too large
3. Consider using a lighter Python setup

## Quick Diagnostic Commands

After deployment, you can run these in Railway CLI:

```bash
# Check if Python is installed
railway run python3 --version

# Check Python location
railway run which python3

# Check if pip works
railway run python3 -m pip --version

# Run diagnostic script
railway run npm run check-python
```

## Alternative: Manual Python Installation

If nixpacks.toml doesn't work, you can manually install Python:

1. **In Railway Settings → Build Command**, use:
```bash
apt-get update && apt-get install -y python3 python3-pip && cd backend && npm install && npm run prisma:generate && cd ../Chatbot/backend && pip3 install --user -r requirements.txt
```

2. **Or use Railway's Environment Variables**:
   - Add `PYTHON_VERSION=3.9`
   - Some Railway buildpacks auto-detect this

## Still Not Working?

1. Check Railway documentation: https://docs.railway.app/deploy/builds
2. Try Railway Discord for support
3. Consider deploying chatbot as separate service with Python buildpack

