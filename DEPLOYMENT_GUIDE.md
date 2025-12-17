# 🚀 EcoSense Deployment (Concise)

Single guide for local dev and production deploys (Railway + Vercel + optional chatbot).

## Prereqs
- Node 18+, Python 3.8+ (for chatbot)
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
**Backend → Railway**
1) New project → Deploy from GitHub → root `backend/`
2) Add env vars above (use pooled Neon URL)
3) Deploy, then run: `railway run npm run prisma:migrate`
4) Health check: `https://<backend>/health`

**Frontend → Vercel**
1) Import repo → root `frontend/`
2) Set `NEXT_PUBLIC_API_URL` to your Railway URL
3) Deploy → test `https://<frontend>`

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
- DB timeouts: Neon may be paused; first hit wakes it. Ensure pooled URL + SSL params.
- CORS: set `ALLOWED_ORIGINS` to your Vercel domain.
- Chatbot 503: enable chatbot and point to deployed Python service.

## Additional Resources
- Get OpenWeather API key: [openweathermap.org/api](https://openweathermap.org/api)
- Get AQICN API token: [aqicn.org/api](http://aqicn.org/api/)
- Neon database setup: [neon.tech](https://neon.tech)

