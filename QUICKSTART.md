# Quick Start Guide

## Prerequisites
- Docker and Docker Compose installed
- pnpm installed (optional, for local development)

## 🚀 Start the Application (Docker)

1. **Start all services:**
```bash
pnpm docker:up
```

This command will:
- ✅ Start PostgreSQL database on port 5432
- ✅ Run database migrations automatically
- ✅ Seed initial test data
- ✅ Start NestJS backend on port 3001
- ✅ Start Next.js frontend on port 3000

2. **Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api/settings
- Database: localhost:5432

3. **Stop all services:**
```bash
pnpm docker:down
```

## 🧪 Test the Application

### Using the UI (http://localhost:3000)

1. **View Settings:**
   - Switch between Development and Production environments
   - See all settings for the selected environment

2. **Create a Setting:**
   - Click "Create Setting" button
   - Fill in the form:
     - Key: `my_setting`
     - Environment: `development`
     - Value: `{"test": "value"}`
     - Public: checked/unchecked
   - Click "Create"

3. **Edit a Setting:**
   - Click "Edit" on any setting
   - Modify the value or visibility
   - Click "Update"

4. **View History:**
   - Click "History" on any setting
   - See all changes with previous and new values

5. **Delete a Setting:**
   - Click "Delete" on any setting
   - Confirm deletion

### Using the API

**Get all settings (public only):**
```bash
curl http://localhost:3001/api/settings?environment=development
```

**Get all settings (including private, with token):**
```bash
curl -H "x-api-token: secret-token-123" \
  http://localhost:3001/api/settings?environment=development
```

**Create a setting:**
```bash
curl -X POST http://localhost:3001/api/settings \
  -H "Content-Type: application/json" \
  -H "x-api-token: secret-token-123" \
  -d '{
    "key": "test_key",
    "environment": "development",
    "value": {"example": "data"},
    "is_public": true
  }'
```

**Update a setting:**
```bash
curl -X PATCH http://localhost:3001/api/settings/{id} \
  -H "Content-Type: application/json" \
  -H "x-api-token: secret-token-123" \
  -d '{
    "value": {"updated": "value"},
    "is_public": false
  }'
```

**Get setting history:**
```bash
curl -H "x-api-token: secret-token-123" \
  http://localhost:3001/api/settings/{id}/history
```

**Delete a setting:**
```bash
curl -X DELETE http://localhost:3001/api/settings/{id} \
  -H "x-api-token: secret-token-123"
```

## 📊 Initial Test Data

The database is seeded with the following test settings:

### Development Environment
- `api_url`: "http://localhost:3001" (public)
- `database_url`: "postgresql://localhost:5432/dev_db" (private)
- `max_connections`: 100 (public)
- `debug_mode`: true (public)
- `api_key`: "dev-secret-key-12345" (private)

### Production Environment
- `api_url`: "https://api.production.com" (public)
- `database_url`: "postgresql://prod-server:5432/prod_db" (private)
- `max_connections`: 500 (public)
- `debug_mode`: false (public)
- `api_key`: "prod-secret-key-67890" (private)

## 🔑 Authentication

- **API Token:** `secret-token-123`
- **Header:** `x-api-token: secret-token-123`
- **Required for:** Create, Update, Delete, History, and viewing private settings

## 🛠️ Troubleshooting

### Port already in use
If ports 3000, 3001, or 5432 are already in use:
```bash
# Stop existing containers
pnpm docker:down

# Or change ports in docker-compose.yml
```

### Database connection issues
```bash
# Check if PostgreSQL is healthy
docker ps

# View backend logs
docker logs settings-backend

# Restart services
pnpm docker:down
pnpm docker:up
```

### Frontend not loading
```bash
# Check frontend logs
docker logs settings-frontend

# Rebuild frontend
pnpm docker:down
pnpm docker:up --build
```

## 📝 Local Development (without Docker)

1. **Install dependencies:**
```bash
pnpm install
```

2. **Start PostgreSQL:**
```bash
docker run -d \
  --name settings-postgres \
  -e POSTGRES_DB=settings_db \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  postgres:15-alpine
```

3. **Configure environment variables:**

Create `apps/backend/.env`:
```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=admin
DATABASE_PASSWORD=password
DATABASE_NAME=settings_db
API_TOKEN=secret-token-123
PORT=3001
```

Create `apps/frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_API_TOKEN=secret-token-123
```

4. **Run migrations:**
```bash
cd apps/backend
pnpm migration:run
```

5. **Start development servers:**
```bash
# From root directory
pnpm dev
```

## 🎯 Key Features to Test

1. **Composite Unique Constraint:**
   - Try creating `api_url` for development (should fail - already exists)
   - Create `new_key` for development (should succeed)
   - Create `new_key` for production (should succeed - different environment)

2. **Transaction-based History:**
   - Update any setting
   - Check history to see previous and new values
   - All changes are atomic

3. **Public vs Private:**
   - Access settings without token (only public visible)
   - Access settings with token (all visible)

4. **Environment Switching:**
   - Switch between Development and Production in UI
   - Notice different settings for each environment
