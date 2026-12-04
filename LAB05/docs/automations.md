# Lab 05 – Automations Write-Up

## 1. `/test-and-fix` (Custom Slash Command)
- **Goal:** Automate the repetitive loop of running tests, diagnosing failures, fixing source code, and re-running tests.
- **Design:**
  - Type: Slash command (`.claude/commands/test-and-fix.md`)
  - Inputs: Optional `$ARGUMENTS` (test file path or pattern)
  - Outputs: One-line summary if passing, or a table of failures, fixes, and modified files
  - Tools allowed: Standard workspace tools via Claude Code
  - Why: Standardizes how the team runs TDD/regression checks without repeating prompt instructions.
- **How to run it:** `/test-and-fix` or `/test-and-fix server/tests/requests.test.ts`
- **Before vs. after:** Manually copying stack traces and reminding the agent not to weaken tests took ~3–5 minutes per cycle; `/test-and-fix` completes in one command with consistent formatting.
- **Safety:** Explicitly forbids editing any files under `tests/` or `e2e/` and caps retries at 3 iterations so the agent cannot loop indefinitely or weaken assertions.

---

## 2. `code-reviewer` (Read-Only Subagent)
- **Goal:** Automate pre-PR diff review against `LAB02/docs/PRD.md` and `LAB02/CLAUDE.md`.
- **Design:**
  - Type: Subagent (`.claude/agents/code-reviewer.md`)
  - Inputs: Current branch diff (`git diff main...HEAD`), `PRD.md`, `CLAUDE.md`
  - Outputs: Structured list of `[severity HIGH/MED/LOW] file:line - problem - suggested fix` and `Ready for PR: yes/no`
  - Tools allowed: `Read, Grep, Glob, Bash` (read-only + git diff; **no Edit/Write tools**)
  - Why: Isolates review into a fresh context and enforces least-privilege tool access.
- **How to run it:** *"Use the code-reviewer subagent on my branch."*
- **Before vs. after:** Manual self-reviews often missed convention mismatches (`{ "error": "..." }` format or scope creep); the subagent catches them consistently in < 30 seconds before opening a PR.
- **Safety:** Write/Edit tools are omitted from `tools:` in the subagent frontmatter, preventing it from modifying code during a review.

---

## 3. Playwright MCP Server (`.mcp.json`)
- **Goal:** Let the agent interact with the running DormFix UI in a real browser to verify UI flows and capture screenshots.
- **Design:**
  - Type: Project-scoped MCP server (`.mcp.json`) using `@playwright/mcp@latest`
  - Inputs / Outputs: Browser navigation, form interactions, DOM snapshots, screenshots
  - Why: Allows visual/UI verification without writing one-off scripts.
- **How to run it:** Committed in `.mcp.json` (`npx @playwright/mcp@latest`); verify with `/mcp` in Claude Code.
- **Safety:** Only uses the official `@playwright/mcp` package; never pointed at production data or authenticated external accounts.
