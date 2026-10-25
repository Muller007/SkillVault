# SkillVault

Skills verification and job matching for informal service workers.

- **Frontend:** React + Vite, deployed to Vercel
- **Backend:** FastAPI + SQLite, deployed to Render

## Structure

```
skillvault/
├── backend/
│   ├── main.py            # API: workers, skill tests, gigs
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Pages: find workers, join & test, post job
│   │   ├── api.js         # Backend client
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
├── .gitignore
└── README.md
```

## Run locally

**Backend**
```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```
API docs: http://localhost:8000/docs

**Frontend** (new terminal)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
App: http://localhost:5173

## Deploy

1. Push to GitHub (see below).
2. Deploy the backend on Render (New → Web Service → connect the repo):
   - Root directory: `backend`
   - Build command: `pip install -r requirements.txt`
   - Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - Environment variables: `ALLOWED_ORIGINS` = your Vercel URL (add it after step 3 if needed), `PASS_MARK` = `70`
   - Copy the Render URL, e.g. `https://skillvault-api.onrender.com`
3. Deploy the frontend on Vercel (Add New → Project → import the repo):
   - Root directory: `frontend`
   - Framework preset: Vite (auto-detected)
   - Environment variable: `VITE_API_URL` = your Render URL
4. Go back to Render and set `ALLOWED_ORIGINS` to your Vercel URL exactly (no trailing slash).

Note: Render's free tier sleeps after inactivity, so the first request can take ~30 seconds. SQLite data on Render's free tier is not persistent across redeploys. Move to Postgres or a paid disk before collecting real worker data.

## Push to GitHub

```bash
cd skillvault
git init
git add .
git commit -m "Initial SkillVault MVP"
git branch -M main
git remote add origin https://github.com/<your-username>/skillvault.git
git push -u origin main
```
Create the empty `skillvault` repo on github.com first (no README, no .gitignore).

## Roadmap (not yet built)
- Real skill tests with a larger question bank per skill
- WhatsApp verification via Twilio
- Persistent Postgres database
- Gig applications and worker-to-customer messaging
- AMKA Finance integration
