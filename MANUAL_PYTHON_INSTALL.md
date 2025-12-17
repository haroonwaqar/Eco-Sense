# 🐍 Manual Python Installation in Railway

If `nixpacks.toml` isn't working, you can manually install Python in Railway.

## Option 1: Using Railway Build Command

1. Go to Railway Dashboard → Your Service → Settings
2. Find **Build Command**
3. Replace it with:
```bash
apt-get update && apt-get install -y python3.9 python3-pip && cd backend && npm install && npm run prisma:generate && cd ../Chatbot/backend && pip3 install --user -r requirements.txt
```

4. Save and redeploy

## Option 2: Using Railway Environment Variables

1. Go to Railway Dashboard → Your Service → Variables
2. Add these environment variables:
   - `PYTHON_VERSION=3.9`
   - `INSTALL_PYTHON=true`

3. Some Railway buildpacks will auto-detect and install Python

## Option 3: Using Startup Script

The server will automatically try to install Python at startup if:
- `NODE_ENV=production` is set
- Python is not found
- The `install-python.sh` script exists

This happens automatically - no action needed!

## Option 4: Using Railway Shell

1. Go to Railway Dashboard → Your Service
2. Click **Shell** or **Terminal**
3. Run:
```bash
apt-get update
apt-get install -y python3.9 python3-pip
python3.9 --version
cd Chatbot/backend
pip3 install --user -r requirements.txt
```

**Note**: This only works for the current session. For permanent installation, use Option 1.

## Option 5: Use Railway's Python Buildpack

1. Go to Railway Dashboard → Your Service → Settings
2. Find **Buildpack** or **Builder**
3. Select **Python** buildpack (if available)
4. Railway will automatically install Python

## Verification

After installation, check logs for:
```
✅ Python detected: python3
   Version: Python 3.9.x
```

Or run in Railway shell:
```bash
python3 --version
which python3
```

## Troubleshooting

### "apt-get: command not found"
- Railway might be using a different base image
- Try using `apk` (Alpine) or `yum` (RHEL) instead

### "Permission denied"
- Make sure you're running as root/admin
- Railway containers usually have root access

### "Package not found"
- Try `python3` instead of `python3.9`
- Or use `python3-pip` package

## Recommended Solution

**Best approach**: Fix the root directory issue so `nixpacks.toml` works:
1. Railway Settings → Root Directory → Set to empty/root (not `backend/`)
2. Redeploy
3. `nixpacks.toml` will automatically install Python

If that doesn't work, use **Option 1** (Build Command) as a fallback.

