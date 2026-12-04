# Review Comparison Report – DormFix (Session 8)

> Mini research question: **How does AI code review compare with human code review on our real code?**

## 1. Setup
- **PR reviewed:** PR #8 (`feat/lab07` – security hardening, tests, and CI scan on `LAB02/server/src/app.ts`)
- **Human reviewers:** VuxDucGiang; time spent: 15 min
- **AI reviewer:** `.claude/agents/code-reviewer.md` subagent prompt (`git diff main...HEAD`); time spent: 2 min

## 2. Results
| # | Comment summary | Category* | Found by (Human / AI / Both) | Valid? (Y/N) | Severity (H/M/L) |
|---|-----------------|-----------|------------------------------|--------------|------------------|
| 1 | `cors({ origin: allowedOrigin })` with a single string always echoes the header instead of omitting it for disallowed origins | security | Both | Y | M |
| 2 | `express.json({ limit: '16kb' })` needed explicit `entity.too.large` (413) handling alongside `entity.parse.failed` (400) | api-design | AI | Y | M |
| 3 | `console.error('Unhandled server error')` drops error code/context needed by developers during local debugging | readability | Human | Y | L |
| 4 | `.env.example` should document `CORS_ORIGIN` so teammates know why requests fail on custom ports | docs | Human | Y | L |
| 5 | AI suggested adding Helmet + rate-limiting middleware immediately (out of scope for single-PR diff) | security | AI | N | L |
| 6 | Security tests in `requests.test.ts` should assert exact header values rather than `.toBeDefined()` | tests | Both | Y | M |

*Categories: correctness, security, performance, readability/naming, tests, API design, UX, docs.

## 3. Summary numbers
- **Human comments:** 4 (valid: 4 / 4 = 100%)
- **AI comments:** 4 (valid: 3 / 4 = 75%)
- **Overlap:** 2
- **Categories where humans were better:** documentation/team ergonomics (`docs`), scope discipline, and practical debugging trade-offs (`readability`).
- **Categories where AI was better:** edge-case protocol/error-code handling (`api-design`, e.g., `entity.too.large` → `413`) and fast mechanical checklist scanning.

## 4. Examples
- **One comment AI made that humans missed:**
  > `[api-design] LAB02/server/src/app.ts:28 – express.json({ limit: '16kb' }) throws entity.too.large on oversized payloads, which falls through to 500. Return 413 with { "error": "Payload too large" }.`
- **One comment humans made that AI missed:**
  > `[docs] LAB02/.env.example – Add CORS_ORIGIN="http://localhost:5173" so teammates running on another port know which env var controls CORS.`
- **One AI comment that was wrong / noisy (false positive):**
  > `[security] Add express-rate-limit and helmet packages.` — Out of scope for the minimal-dependency constraint in `CLAUDE.md`; custom 3-line security headers already satisfy the requirement.

## 5. Our heuristics for trusting AI review
1. **Trust AI for mechanical edge cases** (missing status codes, malformed input, header assertions), but always verify against the actual runtime behavior with a test.
2. **Do not trust AI on scope or new dependencies** — AI frequently suggests extra libraries (`helmet`, `rate-limit`) that violate project constraints in `CLAUDE.md`.
3. **Humans must own PRD/business-rule and DX checks** (whether `.env.example`, README, and acceptance criteria match how teammates actually use the app).
4. **Never copy an AI review comment blindly** — require a line reference and a reproducible failure before requesting changes from a teammate.
