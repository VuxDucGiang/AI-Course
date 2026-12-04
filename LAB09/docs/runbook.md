# Runbook – DormFix

## Service overview
- **Frontend URL:** `https://dormfix-web.vercel.app` (replace with live Vercel URL after deployment)
- **Backend URL:** `https://dormfix-api.onrender.com` (replace with live Render URL after deployment)
- **Health check:** `GET /health` -> returns `200 { "status": "ok", "db": "ok" }` or `503` if DB is unreachable
- **Hosting:** Vercel (static React/Vite frontend) + Render (Node/Express backend)
- **Database:** PostgreSQL on Neon/Supabase in production; SQLite (`file:./dev.db`) locally
- **Owners (on-call):** Security & DevOps lead (VuxDucGiang)

## Run locally
```bash
cd LAB02
cp .env.example server/.env
npm install
npx prisma generate --schema=server/prisma/schema.prisma
npx prisma db push --schema=server/prisma/schema.prisma
npm run dev
```

## Environment variables
| Name | Where set | Purpose |
|------|-----------|---------|
| `PORT` | Render env / `server/.env` | HTTP port (default `3000`) |
| `DATABASE_URL` | Render env (secret) | PostgreSQL connection string (Neon/Supabase) or SQLite path locally. Server fails fast on startup if missing. |
| `CORS_ORIGIN` | Render env | Exact frontend origin allowed by CORS (e.g., `https://dormfix-web.vercel.app`) |
| `VITE_API_URL` | Vercel env | Public backend URL (e.g., `https://dormfix-api.onrender.com`); leave empty locally to use Vite proxy |

## Deploy
1. **Backend (Render):** Connect GitHub repo using `LAB09/deploy/render.yaml` (rootDir `LAB02`, build `npm ci && npx prisma generate && npm run build --workspace=server`, start `npm run start --workspace=server`). Set `DATABASE_URL` and `CORS_ORIGIN` in Render dashboard.
2. **Frontend (Vercel):** Import repo with root directory `LAB02/client`, framework Vite, and set `VITE_API_URL` to the Render backend URL.
3. **Auto-deploy:** Merging a PR into `main` triggers automatic redeployment on both Render and Vercel.
4. **Post-deploy verification:**
   - Check `GET https://<backend>/health` returns `{ "status": "ok", "db": "ok" }`.
   - Open frontend on mobile (375 px) and test create -> list -> edit -> delete.

## Roll back
1. **Render:** Open Render Dashboard -> `dormfix-api` -> *Events* -> select last known-good deploy -> click **Rollback to this deploy**.
2. **Vercel:** Open Vercel Dashboard -> *Deployments* -> select previous working deployment -> click **Promote to Production**.
3. **Git:** Revert the faulty merge commit (`git revert -m 1 <merge-sha>`) and push via PR to `main`.

## Known issues / common alerts
| Symptom | Likely cause | First action |
|---------|-------------|--------------|
| First request takes 30–60 s | Render free-tier cold start after idle sleep | Wait for wake-up; ping `/health` 5 min before demos |
| `GET /health` returns `503` (`db: "unreachable"`) | Invalid `DATABASE_URL` or paused Neon/Supabase DB | Check Render env vars and Neon/Supabase project status |
| Frontend requests blocked in browser console | `CORS_ORIGIN` mismatch (trailing slash or wrong domain) | Update `CORS_ORIGIN` in Render to match exact Vercel origin |
| Server exits immediately on boot | Missing required `DATABASE_URL` env var | Check Render startup logs (`level: 50`) and set `DATABASE_URL` |
