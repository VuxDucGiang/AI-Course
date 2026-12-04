# Security Report – DormFix (Session 7)

## 1. Scans run
| Tool | Command | Date | # findings |
|------|---------|------|-----------|
| npm audit | `npm audit --workspaces` (inside `LAB02/`) | 2026-12-04 | 8 advisories (1 moderate, 5 high, 2 critical) |
| Manual / agent security review | Code review of `LAB02/server/src/` & `LAB02/client/src/` | 2026-12-04 | 4 findings (3 fixed now, 1 planned for auth) |
| Semgrep (CI) | `semgrep scan --config auto --error` | Configured in `.github/workflows/ci.yml` | Runs automatically on PRs / push to `main` |

## 2. Triage Table
| Source | Finding | File:line | Real issue? | Severity | Decision |
|--------|---------|-----------|-------------|----------|----------|
| Manual/Agent review | Wildcard CORS `cors()` allows any origin | `LAB02/server/src/app.ts:8` | Yes | Medium | **Fix now** – restrict to `CORS_ORIGIN` |
| Manual/Agent review | Express exposes `X-Powered-By` and lacks security headers | `LAB02/server/src/app.ts:6` | Yes | Low/Medium | **Fix now** – disable `x-powered-by` & add headers |
| Manual/Agent review | Unbounded JSON body & unhandled malformed JSON returns 500 | `LAB02/server/src/app.ts:9,17` | Yes | Medium | **Fix now** – `16kb` limit + safe `400`/`413` handler |
| npm audit | `vitest` / `@vitest/mocker` / `tinypool` (RCE / path traversal) | `LAB02/package-lock.json` | Dev-only (not exploitable in prod) | High/Critical | **Defer** – `devDependencies` only; never deployed in runtime server/client. Plan upgrade to Vitest 5. |
| npm audit | `prisma` -> `deepmerge-ts` / `effect` | `LAB02/package-lock.json` | Dev CLI only | High | **Defer** – build-time CLI only, not imported by `@prisma/client` runtime. |
| npm audit | `zod < 4.6.6` oversized collection memory exhaustion | `LAB02/server/package.json` | Partially mitigated | High | **Mitigated + Defer** – `express.json({ limit: '16kb' })` caps payload size and no array schemas exist; track upgrade to `zod@4`. |
| Manual check | No `dangerouslySetInnerHTML`, no raw SQL in routes, no secrets in git | `LAB02/` | False positive / N/A | – | **Verified clean** – React escapes text by default; Prisma uses parameterized queries; `.env` is gitignored. |

## 3. Fixes (3 real issues fixed)

### Fix 1 – Restrict CORS origin instead of wildcard `*`
- **File / lines:** `LAB02/server/src/app.ts:8-18`, `LAB02/.env.example:3`
- **Rule / category:** Misconfigured CORS / Broken Access Control
- **Risk (what an attacker could do):** Any malicious website could issue cross-origin requests from a victim's browser to the DormFix API.
- **Change (before → after):**
```diff
- app.use(cors());
+ const allowedOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173';
+ app.use(cors({ origin: [allowedOrigin] }));
```
- **Why this fixes the root cause:** Only the configured frontend origin receives `Access-Control-Allow-Origin`; untrusted origins are not granted cross-origin read access.
- **Verification:** Added Supertest assertion verifying `http://localhost:5173` is allowed and `https://evil.example` receives no `Access-Control-Allow-Origin` header.

### Fix 2 – Disable `X-Powered-By` and add security HTTP headers
- **File / lines:** `LAB02/server/src/app.ts:10-16`
- **Rule / category:** Security Misconfiguration / Information Disclosure
- **Risk (what an attacker could do):** `X-Powered-By: Express` fingerprints the framework; missing `X-Content-Type-Options` and `X-Frame-Options` increase MIME-sniffing and clickjacking risk.
- **Change (before → after):**
```diff
+ app.disable('x-powered-by');
+ app.use((_req, res, next) => {
+   res.setHeader('X-Content-Type-Options', 'nosniff');
+   res.setHeader('X-Frame-Options', 'DENY');
+   res.setHeader('Referrer-Policy', 'no-referrer');
+   next();
+ });
```
- **Why this fixes the root cause:** Removes framework fingerprinting and enforces browser-side protections on every response.
- **Verification:** Added Supertest assertion checking `x-powered-by` is absent and all three security headers are set.

### Fix 3 – Cap JSON body size (`16kb`) and handle malformed JSON safely
- **File / lines:** `LAB02/server/src/app.ts:19,27-40`
- **Rule / category:** Denial of Service (DoS) & Improper Error Handling
- **Risk (what an attacker could do):** Sending oversized JSON payloads can exhaust server memory (also amplifying the `zod` advisory), and malformed JSON previously fell through to a `500` error handler logging raw error objects.
- **Change (before → after):**
```diff
- app.use(express.json());
+ app.use(express.json({ limit: '16kb' }));
...
- app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
-   console.error(err);
-   res.status(500).json({ error: 'Internal server error' });
- });
+ app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
+   if (err && typeof err === 'object' && 'type' in err) {
+     const errType = (err as { type?: string }).type;
+     if (errType === 'entity.parse.failed') {
+       res.status(400).json({ error: 'Invalid JSON payload' });
+       return;
+     }
+     if (errType === 'entity.too.large') {
+       res.status(413).json({ error: 'Payload too large' });
+       return;
+     }
+   }
+   console.error('Unhandled server error');
+   res.status(500).json({ error: 'Internal server error' });
+ });
```
- **Why this fixes the root cause:** Enforces a strict `16kb` request limit at the parser layer and returns clean `400`/`413` JSON responses without exposing stack traces.
- **Verification:** Added Supertest test sending malformed JSON and asserting `400` with `{ error: 'Invalid JSON payload' }`.

## 4. Prevention
- **Security scan added to CI:** [../../.github/workflows/ci.yml](../../.github/workflows/ci.yml) (`security` job running `semgrep/semgrep` + `npm audit --audit-level=high` step).
- **New security rules added to `CLAUDE.md`:** [../../LAB02/CLAUDE.md](../../LAB02/CLAUDE.md) (ownership checks, `zod` validation, CORS/headers/body limits, no secret/stack-trace leaks, prompt-injection defense).
