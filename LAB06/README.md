# Lab 06 – Rapid UI & MVP Checkpoint (M2)

## Part A – 2 UI Options Explored (Requests Screen)
1. **Option 1 (Card List + Top Summary Bar – Chosen):** 4-card summary bar (`Total`, `Open`, `In Progress`, `Resolved`) above the create form and stacked request cards. Works cleanly on 375 px mobile screens without horizontal scrolling.
2. **Option 2 (Sidebar + Data Table):** Rejected for v1 because a multi-column table overflows on 375 px mobile viewports.

## Part B – Design System & Real API Integration
- **Design Tokens:** [../LAB02/client/src/styles/tokens.css](../LAB02/client/src/styles/tokens.css)
  - 1 primary (`#2563eb`), 1 accent (`#0f766e`), neutral slate greys, heading/body font sizes (`1.75rem`, `1.1rem`, `0.95rem`), spacing scale (`4px`–`24px`).
  - Added token usage rule to [../LAB02/CLAUDE.md](../LAB02/CLAUDE.md).
- **Real API Integration:** Added [StatsBar.tsx](../LAB02/client/src/components/StatsBar.tsx) wired to `GET /api/requests/stats` inside `RequestsPage.tsx` (updates live on create, edit, and delete).

## Part C – Responsive & Accessibility Checklist
- [x] **375 px mobile layout:** `.stats-bar` collapses from 4 columns to 2 columns; `.form-row` collapses to 1 column; no horizontal overflow.
- [x] **Keyboard navigation:** All inputs, selects, and buttons are reachable via `Tab` with visible `:focus-visible` outline (`2px solid var(--color-primary)`).
- [x] **Labels & ARIA:** Every form control has a `<label>` or `aria-label`; validation errors use `role="alert"`; summary section has `aria-label="Request summary"`.
- [x] **Contrast:** Dark slate text (`#0f172a`) on white/light-slate surfaces (`#ffffff` / `#f8fafc`) and white text on `#2563eb` primary buttons meet WCAG AA contrast.

## MVP Demo Script (3 minutes)
1. **User & pain:** Dormitory students currently report repairs in scattered chat groups and lose track of status.
2. **Live flow:** Open DormFix → view live stats bar → submit a new request → filter/search by room → edit status to *In Progress* → delete resolved request.
3. **What's next:** Add user authentication and security hardening in Session 7.
