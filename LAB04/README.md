# Lab 04 – Testing with AI

## Deliverables Summary
- **Test Setup (`LAB02/`):**
  - Backend: Vitest + Supertest (`server/src/app.ts` exported without `listen`, isolated SQLite `file:./test.db`).
  - Frontend: Vitest + `@testing-library/react` + `jsdom`.
  - E2E: Playwright (`e2e/requests.spec.ts` with `webServer` in `playwright.config.ts`).
- **TDD (Test-First) Feature:**
  - Commit `7136e18` added the failing acceptance test for `GET /api/requests/stats` **before** the implementation commit.
- **Test Count:**
  - 8 server API tests (`LAB02/server/tests/requests.test.ts`)
  - 4 client component tests (`LAB02/client/tests/RequestForm.test.tsx`)
  - 1 Playwright E2E test (`LAB02/e2e/requests.spec.ts`)
- **GitHub Actions CI:** [../.github/workflows/ci.yml](../.github/workflows/ci.yml)

## Weak-Test Hunt
- **Weak test pattern avoided:** Checking only `expect(res.status).toBeDefined()` or only happy paths.
- **Fix applied:** Every API endpoint test asserts exact HTTP status codes (`200`, `201`, `400`, `404`), error message payloads (`{ "error": "..." }`), and exact response bodies (including `GET /api/requests/stats` counts).
