# Crime Cases Knowledge Base

Full-stack app: React (Vercel) + FastAPI (Railway) + MongoDB Atlas

## Quick Deploy

1. **MongoDB Atlas** — free cluster at cloud.mongodb.com, get connection string
2. **Seed data**: `cd seed && pip install pymongo && MONGO_URL=<atlas_url> python seed.py`
3. **Railway (backend)**: New project → deploy `/backend` folder → set MONGO_URL + DB_NAME=crime_kb
4. **Vercel (frontend)**: New project → deploy `/frontend` folder → set VITE_API_URL=<railway_url>

## Local Dev

```bash
# Backend
cd backend && pip install -r requirements.txt
echo "MONGO_URL=mongodb://localhost:27017" > .env
uvicorn main:app --reload   # http://localhost:8000/docs

# Frontend
cd frontend && npm install
echo "VITE_API_URL=http://localhost:8000" > .env
npm run dev   # http://localhost:5173
```

## Structure
- `backend/` — FastAPI REST API
- `frontend/` — React + TypeScript dashboard
- `seed/` — Sample crime data loader
