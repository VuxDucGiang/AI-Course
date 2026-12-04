# Lab 01 – Notes & Comparison

## Part A – Vague Prompt (`team-board-vague`)

Prompt used:
> `make me a team task board app`

Observations:
- **Technologies chosen:** Plain HTML, CSS, and vanilla JavaScript (no framework, no TypeScript, no build tool — we did not specify a stack).
- **Files created:** 3 files (`index.html`, `style.css`, `app.js`).
- **What works:** Adding a task to *To Do*, moving tasks between *To Do*, *Doing*, and *Done*.
- **What doesn't:**
  - Data is stored only in memory — refreshing the page resets all tasks.
  - No `assignee` field and no `createdAt` date.
  - No max length validation on task titles (titles > 80 characters are accepted without warning).
  - No delete action for tasks.
- **Unexpected commands:** None required since it runs directly in the browser as static files.

---

## Part B – Structured Prompt (`team-board-structured`)

Stack & constraints met:
- **React 19 + Vite + TypeScript** with `localStorage` persistence.
- **3 columns:** *To do*, *Doing*, *Done*.
- **Task fields:** `title` (required, max 80 chars), `assignee` (optional), `createdAt` (ISO date `YYYY-MM-DD`), `status`.
- **Source files:** Exactly 5 files in `src/` (`types.ts`, `storage.ts`, `App.tsx`, `main.tsx`, `App.css`), plain CSS, no UI library.

Edge cases handled:
1. **Empty / whitespace-only title:** Blocked on submit with an accessible inline error message (`role="alert"`).
2. **Title > 80 characters:** Live character counter turns red and form submission is blocked with an explicit length error message.
3. **Page reload / corrupted `localStorage`:** Tasks persist in `localStorage` under `team-board-structured-tasks-v1`; `loadTasks()` validates parsed JSON and falls back safely to default seed data if storage is empty or malformed.

---

## Part C – Comparison & Hallucination Check

| Question | Vague prompt | Structured prompt |
|---|---|---|
| Stack chosen | Vanilla HTML + CSS + JS | React 19 + Vite + TypeScript + Plain CSS |
| Files created | 3 (`index.html`, `style.css`, `app.js`) | 5 source files in `src/` (+ Vite/TS config) |
| Requirements met (out of 5) | 1 / 5 (3 columns only; no React/TS, no `localStorage`, no assignee/date, no 80-char validation) | 5 / 5 |
| Bugs / gaps found | Tasks lost on refresh; no title length limit; no assignee/date | None in core flow after TypeScript & build verification |
| Fixes you had to ask for | Would need persistence, fields, and validation added | None (constraints specified upfront) |

### Hallucination / Wrong Assumption Check
- **Check:** Verified React version in `package.json` (`"react": "^19.0.0"`, `"react-dom": "^19.0.0"`).
- **Observation:** In React 19, `ReactDOM.render` (legacy root API) is removed in favor of `createRoot` from `react-dom/client`, and `JSX.Element` / `React.FC` defaults changed. Using `createRoot` and standard function components with `FormEvent` avoids deprecated APIs. If an agent assumes React 18 or suggests `ReactDOM.render` or `defaultProps` on function components without checking `package.json`, that is a confident-but-wrong assumption (hallucination).
