# Settings Platform

A modern monorepo platform for managing application settings across different environments (development, production) with full history tracking.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TanStack Query, Tailwind CSS
- **Backend**: NestJS, TypeORM, PostgreSQL
- **Monorepo**: pnpm workspaces
- **Containerization**: Docker, Docker Compose

## Features

- ✅ Manage settings across multiple environments (development, production)
- ✅ Public and private settings with API token authentication
- ✅ Full change history tracking with transactions
- ✅ Modern, responsive UI with real-time updates
- ✅ Composite unique constraint (key + environment)
- ✅ Optimized database indexes for performance
- ✅ Docker containerization for easy deployment

## Project Structure

```
settings-platform/
├── apps/
│   ├── backend/          # NestJS API
│   │   ├── src/
│   │   │   ├── settings/
│   │   │   ├── auth/
│   │   │   ├── database/
│   │   │   └── main.ts
│   │   └── Dockerfile
│   └── frontend/         # Next.js 14
│       ├── app/
│       ├── components/
│       ├── lib/
│       └── Dockerfile
├── packages/
│   └── types/            # Shared TypeScript types
├── docker-compose.yml
├── pnpm-workspace.yaml
└── package.json
```

## Prerequisites

- Node.js 18+
- pnpm 8+
- Docker and Docker Compose (for containerized setup)

## Installation

### Option 1: Docker (Recommended)

1. Clone the repository and navigate to the project directory

2. Start all services with Docker Compose:
```bash
pnpm docker:up
```

This will:
- Start PostgreSQL database
- Run database migrations automatically
- Start the NestJS backend on port 3001
- Start the Next.js frontend on port 3000

3. Access the applications:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **PostgreSQL**: localhost:5432

4. Stop all services:
```bash
pnpm docker:down
```

### Option 2: Local Development

1. Install dependencies:
```bash
pnpm install
```

2. Start PostgreSQL (using Docker or local installation):
```bash
docker run -d \
  --name settings-postgres \
  -e POSTGRES_DB=settings_db \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  postgres:15-alpine
```

3. Set up environment variables:

**Backend** (`apps/backend/.env`):
```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=admin
DATABASE_PASSWORD=password
DATABASE_NAME=settings_db
API_TOKEN=secret-token-123
PORT=3001
```

**Frontend** (`apps/frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_API_TOKEN=secret-token-123
```

4. Run database migrations:
```bash
cd apps/backend
pnpm migration:run
```

5. Start development servers:
```bash
# From root directory
pnpm dev
```

This will start both frontend and backend in development mode.

## API Endpoints

### Public Endpoints (no token required for public settings)
- `GET /api/settings?environment=development` - Get all settings
- `GET /api/settings/:key?environment=development` - Get specific setting

### Protected Endpoints (require `x-api-token` header)
- `POST /api/settings` - Create new setting
- `PATCH /api/settings/:id` - Update setting
- `DELETE /api/settings/:id` - Delete setting
- `GET /api/settings/:id/history` - Get change history

### Authentication

Protected endpoints require the `x-api-token` header:
```bash
curl -H "x-api-token: secret-token-123" http://localhost:3001/api/settings
```

## Database Schema

### Settings Table
- Composite unique constraint on `(key, environment)`
- Allows same key for different environments
- Prevents duplicates within same environment

### Settings History Table
- Tracks all changes with previous and new values
- Cascade delete when setting is removed
- Optimized indexes for fast queries

## Scripts

```bash
# Development
pnpm dev                 # Start all apps in dev mode
pnpm build              # Build all apps

# Docker
pnpm docker:up          # Start all services with Docker
pnpm docker:down        # Stop and remove all containers

# Database
pnpm migrate            # Run migrations in Docker container
```

## Environment Variables

### Backend
- `DATABASE_HOST` - PostgreSQL host
- `DATABASE_PORT` - PostgreSQL port
- `DATABASE_USER` - Database user
- `DATABASE_PASSWORD` - Database password
- `DATABASE_NAME` - Database name
- `API_TOKEN` - API authentication token
- `PORT` - Backend server port

### Frontend
- `NEXT_PUBLIC_API_URL` - Backend API URL
- `NEXT_PUBLIC_API_TOKEN` - API token for authenticated requests

## Key Features Explained

### Composite Unique Constraint
The database enforces `UNIQUE(key, environment)`, allowing:
- ✅ `api_url` in development
- ✅ `api_url` in production
- ❌ Duplicate `api_url` in development

### Transaction-based History
All setting updates use database transactions to ensure:
1. Current value is read
2. History record is created
3. Setting is updated
All operations succeed or fail together.

### Public vs Private Settings
- **Public settings**: Visible to all (e.g., `api_url`, `max_connections`)
- **Private settings**: Require API token (e.g., `database_url`, `api_key`)

## Development

### Adding a Migration
```bash
cd apps/backend
pnpm migration:generate src/database/migrations/MigrationName
```

### Building Shared Packages
```bash
pnpm --filter @settings-platform/types build
```

## License

MIT
