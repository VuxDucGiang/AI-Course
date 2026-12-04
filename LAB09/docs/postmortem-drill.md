# Postmortem – Production CORS & DB Env Incident Drill (blameless)

- **Date / duration:** 2026-12-04 / 12 minutes
- **Severity:** SEV2 (API unreachable from frontend)
- **Detected by:** `/health` check and Render JSON logs (`"level":50`)

## Summary
During the Session 9 incident drill, a misconfigured `CORS_ORIGIN` (trailing slash mismatch) and a simulated database connection failure caused frontend API calls to fail and `/health` to return `503`. The team diagnosed the issue from structured JSON logs and `/health`, restored the environment variables, and confirmed full recovery within 12 minutes.

## Timeline
| Time | Event |
|------|-------|
| 10:02 | Fault injected in staging/production environment variables |
| 10:04 | Team observes frontend failing to load requests; Incident Lead opens drill |
| 10:06 | `GET /health` returns `503 { "status": "error", "db": "unreachable" }` |
| 10:08 | Investigator filters Render logs for `"level":50` and identifies DB connection error + CORS origin mismatch |
| 10:11 | Restored valid `DATABASE_URL` and removed trailing slash from `CORS_ORIGIN`; triggered redeploy |
| 10:14 | `GET /health` returns `200 { "status": "ok", "db": "ok" }`; full CRUD verified on mobile |

## Root cause
1. `DATABASE_URL` pointed to an unreachable database host, causing Prisma queries and `/health` to fail.
2. `CORS_ORIGIN` contained a trailing slash (`https://dormfix-web.vercel.app/`), which did not match the browser `Origin` header (`https://dormfix-web.vercel.app`).

## How we diagnosed it
- Checked `GET /health` first (immediately isolated DB connectivity as failing).
- Filtered structured JSON logs by `"level":50` and correlated `requestId` values.
- Prompted the coding agent with sanitized log lines + `/health` output (secrets stripped) to rank the top 3 root causes.

## Fix
Corrected `DATABASE_URL` and `CORS_ORIGIN` in the hosting dashboard and redeployed. Confirmed `/health` returned `200` and end-to-end CRUD succeeded.

## Action items
| Action | Owner | Due |
|--------|-------|-----|
| Normalize trailing slashes when parsing `CORS_ORIGIN` on server startup | DevOps lead | Session 10 |
| Keep `/health` pinged 5 minutes before Demo Day to avoid free-tier cold starts | Tech lead | Session 10 |
| Add a pre-demo checklist to `LAB09/docs/runbook.md` | QA lead | Session 10 |
