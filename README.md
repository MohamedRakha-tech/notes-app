# Smart Notes Workspace

A full-stack note-taking application with markdown support, categories, tags, and an organized workspace.

## Features

- **Workspace** — Browse, search, filter, and sort notes by category, status, or date
- **Pinned Notes** — Pin important notes to the top of your workspace
- **Status Management** — Organize notes as Active, Archived, or Draft
- **Markdown Rendering** — Write notes with headings, bold, italic, lists, inline code, and code blocks
- **Tag System** — Add and filter by tags
- **Dashboard** — Overview with stats (total, pinned, active, archived) and recent notes
- **User Profile** — Avatar upload and account details
- **Authentication** — Register, login, and session management via JWT
- **Dark/Light Theme** — Toggle between themes with system preference detection
- **Responsive** — Works on desktop and mobile

## Getting Started

### Prerequisites

- Node.js
- MongoDB

### Setup

```bash
# Backend
cd backend
cp .env.example .env    # Configure MONGO_URI, JWT_SECRET
npm install
npm start

# Frontend
cd frontend
npm install
npm run dev
```

Opens at `http://localhost:5173`. API runs on `http://localhost:3000`.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Sign in |
| POST | `/auth/logout` | Sign out |
| GET | `/auth/me` | Current user |
| POST | `/auth/avatar` | Upload profile picture |
| GET | `/notes` | List notes (paginated, filterable) |
| GET | `/notes/stats` | Note counts by status |
| GET | `/notes/:id` | Single note |
| POST | `/notes` | Create note |
| PATCH | `/notes/:id` | Update note |
| DELETE | `/notes/:id` | Delete note |
