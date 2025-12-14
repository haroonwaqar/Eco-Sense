# Quick Start Guide - EcoSense with Chatbot

## Prerequisites Check

1. **Node.js** - Run: `node --version` (should be 18+)
2. **Python** - Run: `python --version` (should be 3.8+)
3. **Python Dependencies** - Install chatbot dependencies:
   ```powershell
   cd Chatbot\backend
   pip install -r requirements.txt
   ```

## Starting the Application

### Option 1: Use PowerShell Scripts (Easiest)

**Terminal 1 - Backend:**
```powershell
cd d:\ECOSENSE
.\start-backend.ps1
```

**Terminal 2 - Frontend:**
```powershell
cd d:\ECOSENSE
.\start-frontend.ps1
```

### Option 2: Manual Start

**Terminal 1 - Backend:**
```powershell
cd d:\ECOSENSE\backend
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd d:\ECOSENSE\frontend
npm run dev
```

## What Should Happen

### Backend Terminal Should Show:
```
🚀 Eco Sense API server running on port 5000
📊 Health check: http://localhost:5000/health
💬 Chat API: http://localhost:5000/api/chat
🤖 Starting chatbot backend...
✅ Chatbot backend should be running on port 8001
```

### Frontend Terminal Should Show:
```
  ▲ Next.js 14.x.x
  - Local:        http://localhost:3000
```

## Access Points

- **Main Dashboard**: http://localhost:3000
- **Chatbot**: http://localhost:3000/chat
- **Backend API**: http://localhost:5000/health

## Troubleshooting

### Backend Not Starting?

1. Check if port 5000 is already in use:
   ```powershell
   netstat -ano | findstr ":5000"
   ```

2. Check if Python dependencies are installed:
   ```powershell
   cd Chatbot\backend
   python -m pip list | findstr "uvicorn fastapi"
   ```

3. Install missing dependencies:
   ```powershell
   cd Chatbot\backend
   pip install -r requirements.txt
   ```

### Chatbot Not Working?

1. Check if Python server started:
   ```powershell
   netstat -ano | findstr ":8001"
   ```

2. Check backend logs for Python errors

3. Test the chatbot API directly:
   ```powershell
   curl http://localhost:8001/
   ```

### Frontend Not Starting?

1. Check if port 3000 is already in use:
   ```powershell
   netstat -ano | findstr ":3000"
   ```

2. Install frontend dependencies:
   ```powershell
   cd frontend
   npm install
   ```

## Common Issues

### "Python not found"
- Make sure Python is installed and in PATH
- Try `python3` instead of `python` on some systems

### "Module not found" errors
- Run `npm install` in both `backend` and `frontend` directories
- Run `pip install -r requirements.txt` in `Chatbot/backend`

### Port already in use
- Kill the process using the port or change the port in `.env` files
