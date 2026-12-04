# AI Engineering Log – VuxDucGiang (DormFix)

> Individual log. At least one entry per week from Session 3.

### 2026-12-04 – US-05: Server-side status filter (`GET /api/requests?status=...`)
- **Goal:** Add optional `status` query filtering to `GET /api/requests` following `LAB02/docs/PRD.md` and `LAB02/CLAUDE.md`.
- **Key prompt(s):** "Implement US-05 server-side status filter. Follow CLAUDE.md. Show a short step-by-step plan first and keep changes minimal."
- **What the agent did:** Updated `listRequests(status?)` in `request-service.ts` and added `zod` validation for `req.query.status` in `requests.ts`.
- **What I checked:** Read `git diff`, ran `npm run build` in `LAB02/`, and tested `GET /api/requests?status=open` and invalid status `400` response.
- **What was wrong / what I changed:** Kept the change strictly to 2 server files instead of touching unrelated client components.
- **What I learned:** Planning first and keeping one story per branch makes diffs small and easy to review.
