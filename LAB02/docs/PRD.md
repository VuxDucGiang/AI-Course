# PRD – DormFix (v1)

> Product Requirements Document written for **humans and coding agents**. Keep it short, specific and testable.

## 1. Goal
DormFix helps university dormitory students submit maintenance requests and track repair status (*Open*, *In Progress*, *Resolved*) in one place, replacing scattered chat messages and paper forms.

## 2. Users & roles
| Role | Description | What they can do |
|---|---|---|
| Resident (Student) | Dorm resident (auth added in Session 7) | View, create, edit, and delete maintenance requests |
| Staff (Admin) | Dorm maintenance coordinator (future) | Update status across all rooms |

## 3. User stories & acceptance criteria

### US-01 (Must) – Create a maintenance request
**As a** dorm resident, **I want** to submit a maintenance request with a title, room, and description, **so that** maintenance staff know what needs fixing.

Acceptance criteria (Given / When / Then):
- **Given** I am on the Requests page, **when** I submit a valid title (1–100 chars), room (e.g., `A-302`), and optional description, **then** the server returns `201`, saves the request in SQLite with status `open`, and the new item appears at the top of the list.
- **Given** the title is empty or whitespace-only, **when** I click Submit, **then** I see `"Title is required"` and no `POST /api/requests` request is sent (or the server returns `400` with `{ "error": "..." }`).

### US-02 (Must) – List all maintenance requests
**As a** dorm resident, **I want** to see all maintenance requests in a list, **so that** I can check if an issue is already reported and see its current status.

Acceptance criteria (Given / When / Then):
- **Given** there are saved requests in the database, **when** I open `/`, **then** `GET /api/requests` returns `200` and displays all requests sorted newest-first in `< 1 s` on localhost.
- **Given** there are no requests in the database, **when** I open `/`, **then** I see an empty-state message `"No maintenance requests yet."`.

### US-03 (Must) – Edit a maintenance request
**As a** dorm resident, **I want** to edit a request's title, room, description, or status, **so that** I can correct typos or update progress.

Acceptance criteria (Given / When / Then):
- **Given** an existing request, **when** I click Edit, change the status to `in_progress`, and click Save, **then** `PUT /api/requests/:id` returns `200` and the updated status persists after a page reload.
- **Given** I try to save an edit with an empty room field, **when** I submit, **then** the server returns `400` with `{ "error": "..." }` and the existing record is unchanged.

### US-04 (Must) – Delete a maintenance request
**As a** dorm resident, **I want** to delete a mistaken or resolved request, **so that** the board stays clean.

Acceptance criteria (Given / When / Then):
- **Given** an existing request, **when** I click Delete, **then** `DELETE /api/requests/:id` returns `200` (or `204`) and the item disappears from the list and from the database.
- **Given** a non-existent request ID, **when** `DELETE /api/requests/:id` is called, **then** the server returns `404` with `{ "error": "Request not found" }`.

### US-05 (Must) – Filter requests by status
**As a** dorm resident, **I want** to filter requests by status (*All*, *Open*, *In Progress*, *Resolved*), **so that** I can focus on unresolved issues.

Acceptance criteria (Given / When / Then):
- **Given** requests exist in multiple statuses, **when** I select `open` in the status filter, **then** only requests with status `open` are displayed.
- **Given** a filter is active with no matching requests, **when** I view the list, **then** I see `"No matching requests."`.

### US-06 (Should) – User authentication & ownership
**As a** dorm resident, **I want** to sign in so only I can edit or delete my own requests. *(Planned for Session 7.)*

## 4. Data model (first version)
| Entity | Key fields | Relations |
|---|---|---|
| Request | `id` (Int, autoincrement), `title` (String), `room` (String), `description` (String?), `status` (`open` \| `in_progress` \| `resolved`), `createdAt`, `updatedAt` | Standalone in v1 (linked to `User` in v2) |

## 5. Main screens / flow
1. **Requests Page (`/`)**: Header + status filter + "New Request" form (or inline create/edit form) + list of request cards with Edit and Delete actions.

## 6. Non-functional requirements
- `GET /api/requests` returns up to 100 items in `< 1 s` on localhost.
- All API request bodies are validated with `zod`; invalid payloads return HTTP `400` with `{ "error": "<message>" }`.
- Responsive layout works on a `375 px` wide mobile viewport without horizontal overflow.

## 7. Out of scope
- User login, JWT, and role-based permissions (deferred to Session 7).
- Photo/video attachments and cloud object storage.
- Email, SMS, or push notifications.
- Multi-campus / multi-building admin dashboards.

## 8. Constraints
- Stack: React + Vite + TypeScript (`client/`), Node.js + Express + TypeScript (`server/`), Prisma ORM + SQLite locally, `zod` validation, npm workspaces.
- Free-tier tools only; no paid APIs.

## 9. Open questions
- Should resolved requests auto-archive after 14 days in v2?
