# AI Meeting Notes & Task Extractor

A full-stack MERN application that lets users register, log in, upload meeting transcripts or paste notes, and automatically generate summaries, action items, important discussion points, deadlines, and assignees using an AI provider.

## Features

- JWT authentication with protected routes
- Meeting upload via pasted transcript or `.txt` file
- AI-powered summarization and task extraction
- Dashboard with search, edit, delete, and history views
- Meeting detail page with transcript, summary, tasks, and highlights
- Responsive React UI with reusable components

## Tech Stack

- Frontend: React, React Router, Axios, CSS
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- AI: OpenAI or Gemini via API

## Setup

### 1. Install dependencies

```bash
npm install
npm install --workspace server
npm install --workspace client
```

### 2. Configure environment variables

Create `server/.env` from `server/.env.example` and `client/.env` from `client/.env.example`.

### 3. Run the app

```bash
npm run dev
```

The client runs on `http://localhost:5173` and the server runs on `http://localhost:5000`.

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/meetings`
- `POST /api/meetings`
- `GET /api/meetings/:id`
- `PUT /api/meetings/:id`
- `DELETE /api/meetings/:id`

## Notes

- The backend supports `AI_PROVIDER=openai` or `AI_PROVIDER=gemini`.
- If no API key is configured, the app falls back to a deterministic local extractor so the app still works for demo purposes.
