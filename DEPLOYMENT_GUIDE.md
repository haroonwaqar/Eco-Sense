# 🚀 EcoSense Deployment (Concise)

Single guide for local dev and production deploys (Railway + Vercel + optional chatbot).

## Prereqs
- **Backend (Railway)**: Node 18+, Python 3.8+ (for chatbot)
- **Frontend (Vercel)**: Node 18+ only (NO Python needed)
- Neon PostgreSQL connection string (use the **pooled** one: hostname has `-pooler`)
- API keys: OpenWeather (required), AQICN (optional). Get OpenWeather key from [openweathermap.org/api](https://openweathermap.org/api)

## Environment Variables
**Backend (Railway/local `.env` in `backend/`):**
```
DATABASE_URL=postgresql://...-pooler.../neondb?sslmode=require&channel_binding=require
PORT=5000
NODE_ENV=production
OPENWEATHER_API_KEY=your_key
AQICN_API_KEY=9f1103726093bd307fee7132a2fc6bd3871ee23b
CITIES=Lahore,Karachi,Islamabad
ALLOWED_ORIGINS=https://your-frontend.vercel.app
ENABLE_CHATBOT=false
```
**Frontend (Vercel / `frontend/.env.local`):**
```
NEXT_PUBLIC_API_URL=https://<your-backend>.up.railway.app
```
**Chatbot (if deployed separately):**
```
ECOSENSE_API_URL=https://<your-backend>.up.railway.app
OPENWEATHER_API_KEY=your_key
PORT=8001
```

## Local Development
- Backend: `cd backend && npm install && npm run dev`
- Frontend: `cd frontend && npm install && npm run dev`
- Chatbot (optional): `cd Chatbot/backend && pip install -r requirements.txt && uvicorn main:app --host 0.0.0.0 --port 8001`
- Convenience scripts: `start-backend.ps1`, `start-frontend.ps1`

## Production Deploy

### Backend → Railway (Python Required)

**Why Python?** The backend spawns Python processes on-demand when `/api/chat` is called. Python runs the chatbot scripts.

1) New project → Deploy from GitHub → root directory (not `backend/`)
2) **Important**: Railway will use `nixpacks.toml` in the root to install Python 3.9
3) Add env vars above (use pooled Neon URL)
4) Set `ENABLE_CHATBOT=true` if you want chatbot enabled
5) Deploy, then run: `railway run cd backend && npm run prisma:migrate`
6) Health check: `https://<backend>/health`
7) Verify Python: Check logs for "✅ Python detected: python3" message

**Python Installation (for Chatbot)**
- The `nixpacks.toml` file in the root ensures Python 3.9 is installed
- Python dependencies are installed during build: `pip install --user -r Chatbot/backend/requirements.txt`
- If Python is not found, check Railway logs for build errors
- Alternative: Use Railway's Python buildpack by adding a `runtime.txt` file with `python-3.9`

### Frontend → Vercel (NO Python Needed)

**Why No Python?** The frontend is just a Next.js/React app that makes HTTP requests to the backend API. It doesn't run any Python code.

1) Import repo → root `frontend/`
2) Set `NEXT_PUBLIC_API_URL` to your Railway URL
3) Deploy → test `https://<frontend>`
4) **No Python configuration needed** - Vercel only needs Node.js

**Chatbot (optional)**
- Deploy `Chatbot/backend/` as a separate service (Railway or elsewhere)
- Set `ENABLE_CHATBOT=true` and `CHATBOT_URL`/`ECOSENSE_API_URL` accordingly

## Verify (minimal checklist)
- Backend health: `/health`
- Data fetch: `/api/environment?city=Lahore`
- Alerts: `/api/alerts?city=Lahore`
- Frontend loads and calls API without CORS errors
- Migrations applied (`prisma:migrate`)

## Common fixes
- **DB timeouts**: Neon may be paused; first hit wakes it. Ensure pooled URL + SSL params.
- **CORS**: set `ALLOWED_ORIGINS` to your Vercel domain.
- **Chatbot 503 "Python not found"**:
  - Ensure `nixpacks.toml` exists in root directory
  - Check Railway build logs for Python installation
  - Verify `ENABLE_CHATBOT=true` is set
  - Try redeploying - Railway should detect `nixpacks.toml` automatically
  - Alternative: Add `runtime.txt` with `python-3.9` in root directory
  - Check that `Chatbot/backend/requirements.txt` is accessible during build

## Additional Resources
- Get OpenWeather API key: [openweathermap.org/api](https://openweathermap.org/api)
- Get AQICN API token: [aqicn.org/api](http://aqicn.org/api/)
- Neon database setup: [neon.tech](https://neon.tech)

