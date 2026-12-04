# Lab 09 – Ship It: Deploy & Operate (M3)

## Deliverables
- **Production Readiness (`LAB02/server/` & `client/`):**
  - `GET /health` DB connectivity check (`200 { status: "ok", db: "ok" }` or `503`) in [app.ts](../LAB02/server/src/app.ts) & [request-service.ts](../LAB02/server/src/services/request-service.ts).
  - Structured JSON request/error logging with `x-request-id` (stack traces logged server-side only).
  - Fail-fast `DATABASE_URL` check on startup in [index.ts](../LAB02/server/src/index.ts).
  - Frontend `VITE_API_URL` support in [RequestsPage.tsx](../LAB02/client/src/pages/RequestsPage.tsx).
- **Deploy Configs:** [deploy/render.yaml](deploy/render.yaml) and [deploy/schema.postgres.prisma](deploy/schema.postgres.prisma).
- **Runbook:** [docs/runbook.md](docs/runbook.md).
- **Blameless Postmortem (Incident Drill):** [docs/postmortem-drill.md](docs/postmortem-drill.md).
