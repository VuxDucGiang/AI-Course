# Bug Hunt Notes – Session 8

App: `LAB08/bug-hunt/` (5/5 bugs found, fixed, and covered with regression tests).

| # | Symptom | File:line | Root Cause (Hypothesis) | Fix | Time |
|---|---------|-----------|-------------------------|-----|------|
| 1 | `GET /api/tasks?page=1&limit=3` skips "Write PRD draft" | `src/app.js:26` | Off-by-one pagination: `start = page * limit` starts at index 3 instead of 0 for page 1 | `const start = (page - 1) * limit;` (with `Math.max(1, ...)`) | 3 min |
| 2 | `?q=write` returns only 1 task instead of 2 | `src/app.js:20` | Case-sensitive `.includes(req.query.q)` misses `"Write PRD draft"` | Lowercase both `t.title` and `String(req.query.q)` before `.includes()` | 2 min |
| 3 | `?done=false` returns empty / wrong tasks | `src/app.js:23` | `Boolean("false")` evaluates to `true` in JavaScript | Compare `req.query.done === "true"` strictly | 3 min |
| 4 | User 2 can delete User 1's task | `src/app.js:46-52` | Missing ownership check on `DELETE /api/tasks/:id` | Check `if (tasks[idx].ownerId !== req.userId) return res.status(403).json({ error: "Forbidden" });` | 3 min |
| 5 | Tags from one task leak onto later tasks with no tags | `src/store.js:8-9` | `Object.assign(DEFAULT_TASK, ...)` mutates the shared `DEFAULT_TASK` and its `tags` array | Create a fresh object `{ id, title, ownerId, done: false, tags: Array.isArray(tags) ? [...tags] : [] }` | 4 min |

## Case Where First Assumption Was Checked Carefully
- On **Bug 5**, a shallow `{ ...task }` copy was already present on line 10 of `store.js`, which can fool a quick glance into thinking `task` was cloned safely. Isolating `Object.assign(DEFAULT_TASK, ...)` showed that `DEFAULT_TASK.tags` was still the same array reference mutated across calls.

## Verification
All 8 tests (3 existing + 5 new regression tests in `LAB08/bug-hunt/tests/basic.test.js`) pass via `npm test`.
