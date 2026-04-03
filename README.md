# hatefull.io

A social media platform where you don't "like" things — you **hate** them. A blend of Facebook, Reddit, and Twitter with a twist.

## Features

- **Posts** — Share what you hate (text + optional images)
- **Hate button** — Instead of likes, express your hate
- **Hate Hubs** — Community forums (like subreddits) organized around shared hatreds
- **Comments** — Threaded replies on posts
- **User profiles** — See someone's hate history
- **Most Hated** — Trending feed ranked by hate count
- **Auth** — JWT-based registration and login

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React, TypeScript, Vite, Tailwind CSS |
| Backend    | Node.js, Express, TypeScript        |
| Database   | PostgreSQL + Prisma ORM             |
| Auth       | JWT + bcrypt                        |
| Dev        | Docker Compose (Postgres)           |

## Getting Started

### Prerequisites

- Node.js 18+
- Docker (for PostgreSQL)

### 1. Start the database

```bash
docker compose up -d
```

### 2. Set up environment

```bash
cp server/.env.example server/.env
```

### 3. Install dependencies

```bash
npm install
```

### 4. Run database migrations

```bash
npm run db:migrate
```

### 5. Seed sample data (optional)

```bash
npm run db:seed
```

### 6. Start development servers

```bash
npm run dev
```

This starts:
- **API** at http://localhost:3001
- **Frontend** at http://localhost:5173

## Project Structure

```
hatefull.io/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # Auth context
│   │   ├── lib/            # API client & types
│   │   └── pages/          # Route pages
│   └── ...
├── server/                 # Express backend
│   ├── prisma/
│   │   ├── schema.prisma   # Database schema
│   │   └── seed.ts         # Seed data
│   └── src/
│       ├── lib/            # Prisma client, auth utils
│       └── routes/         # API route handlers
├── docker-compose.yml      # PostgreSQL container
└── package.json            # Workspace root
```

## API Endpoints

| Method | Path                        | Description              |
|--------|-----------------------------|--------------------------|
| POST   | `/api/auth/register`        | Create account           |
| POST   | `/api/auth/login`           | Log in                   |
| GET    | `/api/auth/me`              | Get current user         |
| GET    | `/api/feed`                 | Global feed              |
| GET    | `/api/feed/most-hated`      | Most hated posts         |
| POST   | `/api/posts`                | Create post              |
| GET    | `/api/posts/:id`            | Get post with comments   |
| DELETE | `/api/posts/:id`            | Delete own post          |
| POST   | `/api/posts/:id/hate`       | Toggle hate on post      |
| POST   | `/api/posts/:id/comments`   | Add comment              |
| GET    | `/api/hubs`                 | List all Hate Hubs       |
| POST   | `/api/hubs`                 | Create Hate Hub          |
| GET    | `/api/hubs/:slug`           | Get hub details          |
| GET    | `/api/hubs/:slug/posts`     | Get hub posts            |
| POST   | `/api/hubs/:slug/membership`| Join/leave hub           |
| GET    | `/api/users/:username`      | Get user profile         |
| GET    | `/api/users/:username/posts`| Get user's posts         |
| PATCH  | `/api/users/me/profile`     | Update own profile       |

## Future: Ad Revenue Model

Companies will be able to pay to access aggregated "hate data" — insights into what people dislike about their products — enabling them to improve based on real consumer frustration.
