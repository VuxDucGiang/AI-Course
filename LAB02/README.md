# DormFix – Lab 02 (Specs, Agent Context & Full-Stack Scaffold)

DormFix is a dormitory maintenance request tracker built with React + Vite + TypeScript (`client/`), Node.js + Express + TypeScript (`server/`), Prisma ORM (SQLite), and `zod`.

## Project structure
- `docs/problem-statement.md` – Problem statement
- `docs/PRD.md` – Product Requirements Document (v1) with MoSCoW user stories and Given/When/Then acceptance criteria
- `CLAUDE.md` – Agent context, stack, commands, conventions, and workflow rules
- `server/` – Express API + Prisma SQLite database (`/api/requests`)
- `client/` – React + Vite UI for creating, listing, filtering, editing, and deleting maintenance requests

## Setup & Run

1. **Install dependencies** (from `LAB02/`):
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example server/.env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example server\.env`)*

3. **Initialize the SQLite database**:
   ```bash
   cd server
   npx prisma generate
   npx prisma db push
   cd ..
   ```

4. **Start development servers** (client on `http://localhost:5173`, server on `http://localhost:3000`):
   ```bash
   npm run dev
   ```

5. **Build both workspaces**:
   ```bash
   npm run build
   ```

## API Endpoints
- `GET /api/requests` – List all maintenance requests
- `GET /api/requests/:id` – Get a single request by ID
- `POST /api/requests` – Create a request (`title`, `room`, optional `description`)
- `PUT /api/requests/:id` – Update a request (`title`, `room`, `description`, `status`)
- `DELETE /api/requests/:id` – Delete a request
