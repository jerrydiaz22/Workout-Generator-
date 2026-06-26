# Workout Generator

A full-stack workout generator built with React, Node/Express, and PostgreSQL. Uses the [MuscleWiki API](https://api.musclewiki.com) to fetch real exercises.

## Tech Stack

- **Frontend**: React 18 + React Router + Vite
- **Backend**: Node.js + Express (ES Modules)
- **Database**: PostgreSQL
- **Auth**: JWT + bcrypt
- **Exercise Data**: MuscleWiki API

---

## Prerequisites

- Node.js 18+
- PostgreSQL 14+ running locally (or a hosted instance)
- A MuscleWiki API key (get one at [api.musclewiki.com](https://api.musclewiki.com))

---

## Setup

### 1. Clone and install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```
PORT=3001
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/workout_generator
JWT_SECRET=pick_a_long_random_string
MUSCLEWIKI_API_KEY=your_key_from_musclewiki
```

> **Create the database first:**
> ```sql
> CREATE DATABASE workout_generator;
> ```
> The schema tables will be auto-created on server start via `initDb()`.

### 3. Run the backend

```bash
cd backend
npm run dev   # uses nodemon for hot reload
# or
npm start
```

Server starts at `http://localhost:3001`.

### 4. Run the frontend

```bash
cd frontend
npm run dev
```

App opens at `http://localhost:5173`. The Vite dev server proxies `/api/*` to the backend automatically.

---

## API Reference

### Auth

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | `{ email, password }` | Create account |
| POST | `/api/auth/login` | `{ email, password }` | Login, returns JWT |

### Workouts (requires `Authorization: Bearer <token>`)

| Method | Endpoint | Params | Description |
|--------|----------|--------|-------------|
| GET | `/api/workouts/body-parts` | — | List selectable body parts |
| GET | `/api/workouts/generate` | `?bodyPart=chest&goal=strength` | Fetch 5 exercises + prescription |
| GET | `/api/workouts/history` | — | Last 20 workouts for user |

### Rep Prescriptions

| Goal | Sets | Reps | Rest |
|------|------|------|------|
| Strength | 5 | 3–5 | 3–5 min |
| Hypertrophy | 4 | 8–12 | 60–90 sec |

---

## Project Structure

```
workout-generator/
├── backend/
│   ├── db/
│   │   ├── index.js        # pg Pool + initDb()
│   │   └── schema.sql      # raw SQL reference
│   ├── middleware/
│   │   └── auth.js         # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js         # /api/auth/*
│   │   └── workouts.js     # /api/workouts/*
│   ├── .env.example
│   ├── package.json
│   └── server.js           # Express entry point
└── frontend/
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── AuthPage.jsx
    │   │   └── DashboardPage.jsx
    │   ├── components/
    │   │   └── ExerciseCard.jsx
    │   ├── api.js           # fetch helpers
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## MuscleWiki API Notes

- The API requires an `X-API-Key` header on paid plans. The free BASIC tier (500 calls/mo) only works through their Playground, not direct API calls. The TESTING plan ($10/mo) unlocks direct API access.
- Exercises are filtered by category (e.g. `Chest`, `Back`, `Legs`) via `?category=` query param.
- If no API key is set in `.env`, requests will be sent without auth (works if MuscleWiki allows unauthenticated access on their end for your tier).
