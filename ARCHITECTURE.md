# System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         User Browser                         │
│                     http://localhost:3000                    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ HTTP Requests
                         │
┌────────────────────────▼────────────────────────────────────┐
│                    Next.js Frontend                          │
│                  (Port 3000, Container)                      │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Settings    │  │   Setting    │  │   History    │     │
│  │   Table      │  │    Form      │  │    Modal     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
│  ┌──────────────────────────────────────────────────┐      │
│  │         TanStack Query (Caching Layer)           │      │
│  └──────────────────────────────────────────────────┘      │
│                                                              │
│  ┌──────────────────────────────────────────────────┐      │
│  │              API Client (lib/api.ts)             │      │
│  └──────────────────────────────────────────────────┘      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ REST API Calls
                         │ x-api-token: secret-token-123
                         │
┌────────────────────────▼────────────────────────────────────┐
│                    NestJS Backend                            │
│                  (Port 3001, Container)                      │
│                                                              │
│  ┌──────────────────────────────────────────────────┐      │
│  │         Settings Controller (REST API)           │      │
│  │  GET    /api/settings?environment=dev            │      │
│  │  GET    /api/settings/:key?environment=dev       │      │
│  │  POST   /api/settings                            │      │
│  │  PATCH  /api/settings/:id                        │      │
│  │  DELETE /api/settings/:id                        │      │
│  │  GET    /api/settings/:id/history                │      │
│  └──────────────────────┬───────────────────────────┘      │
│                         │                                    │
│  ┌──────────────────────▼───────────────────────────┐      │
│  │            API Token Guard                       │      │
│  │  (Validates x-api-token header)                  │      │
│  └──────────────────────┬───────────────────────────┘      │
│                         │                                    │
│  ┌──────────────────────▼───────────────────────────┐      │
│  │           Settings Service                       │      │
│  │  - CRUD operations                               │      │
│  │  - Transaction management                        │      │
│  │  - History tracking                              │      │
│  └──────────────────────┬───────────────────────────┘      │
│                         │                                    │
│  ┌──────────────────────▼───────────────────────────┐      │
│  │            TypeORM (ORM Layer)                   │      │
│  └──────────────────────┬───────────────────────────┘      │
└─────────────────────────┼────────────────────────────────────┘
                          │
                          │ SQL Queries
                          │
┌─────────────────────────▼────────────────────────────────────┐
│                    PostgreSQL Database                        │
│                  (Port 5432, Container)                       │
│                                                               │
│  ┌────────────────────────────────────────────────────┐     │
│  │              settings (Table)                      │     │
│  │  - id (uuid, PK)                                   │     │
│  │  - key (varchar)                                   │     │
│  │  - environment (enum)                              │     │
│  │  - value (jsonb)                                   │     │
│  │  - is_public (boolean)                             │     │
│  │  - created_at, updated_at (timestamp)              │     │
│  │                                                     │     │
│  │  UNIQUE(key, environment) ← CRITICAL               │     │
│  │  INDEX(key, environment)                           │     │
│  │  INDEX(is_public) WHERE is_public = true          │     │
│  └────────────────────────────────────────────────────┘     │
│                                                               │
│  ┌────────────────────────────────────────────────────┐     │
│  │         settings_history (Table)                   │     │
│  │  - id (uuid, PK)                                   │     │
│  │  - setting_id (uuid, FK → settings.id)            │     │
│  │  - previous_value (jsonb)                          │     │
│  │  - new_value (jsonb)                               │     │
│  │  - changed_by (varchar)                            │     │
│  │  - changed_at (timestamp)                          │     │
│  │                                                     │     │
│  │  INDEX(setting_id, changed_at DESC)                │     │
│  │  ON DELETE CASCADE                                 │     │
│  └────────────────────────────────────────────────────┘     │
└───────────────────────────────────────────────────────────────┘
```

## Data Flow Diagrams

### 1. Create Setting Flow

```
User                Frontend              Backend               Database
 │                     │                     │                     │
 │  Click "Create"     │                     │                     │
 ├────────────────────>│                     │                     │
 │                     │                     │                     │
 │  Fill Form          │                     │                     │
 │  Submit             │                     │                     │
 ├────────────────────>│                     │                     │
 │                     │                     │                     │
 │                     │  POST /api/settings │                     │
 │                     │  + x-api-token      │                     │
 │                     ├────────────────────>│                     │
 │                     │                     │                     │
 │                     │                     │  Validate Token     │
 │                     │                     │  (ApiTokenGuard)    │
 │                     │                     │                     │
 │                     │                     │  INSERT INTO        │
 │                     │                     │  settings           │
 │                     │                     ├────────────────────>│
 │                     │                     │                     │
 │                     │                     │  Check UNIQUE       │
 │                     │                     │  (key, environment) │
 │                     │                     │                     │
 │                     │                     │  Return new row     │
 │                     │                     │<────────────────────┤
 │                     │                     │                     │
 │                     │  201 Created        │                     │
 │                     │  { id, key, ... }   │                     │
 │                     │<────────────────────┤                     │
 │                     │                     │                     │
 │  Success Message    │                     │                     │
 │  Refresh Table      │                     │                     │
 │<────────────────────┤                     │                     │
```

### 2. Update Setting Flow (with Transaction)

```
User                Frontend              Backend               Database
 │                     │                     │                     │
 │  Click "Edit"       │                     │                     │
 ├────────────────────>│                     │                     │
 │                     │                     │                     │
 │  Modify Value       │                     │                     │
 │  Submit             │                     │                     │
 ├────────────────────>│                     │                     │
 │                     │                     │                     │
 │                     │  PATCH /api/        │                     │
 │                     │  settings/:id       │                     │
 │                     │  + x-api-token      │                     │
 │                     ├────────────────────>│                     │
 │                     │                     │                     │
 │                     │                     │  START TRANSACTION  │
 │                     │                     ├────────────────────>│
 │                     │                     │                     │
 │                     │                     │  SELECT current     │
 │                     │                     │  FROM settings      │
 │                     │                     │  WHERE id = ?       │
 │                     │                     ├────────────────────>│
 │                     │                     │                     │
 │                     │                     │  Return old value   │
 │                     │                     │<────────────────────┤
 │                     │                     │                     │
 │                     │                     │  INSERT INTO        │
 │                     │                     │  settings_history   │
 │                     │                     │  (previous, new)    │
 │                     │                     ├────────────────────>│
 │                     │                     │                     │
 │                     │                     │  History saved      │
 │                     │                     │<────────────────────┤
 │                     │                     │                     │
 │                     │                     │  UPDATE settings    │
 │                     │                     │  SET value = ?      │
 │                     │                     │  WHERE id = ?       │
 │                     │                     ├────────────────────>│
 │                     │                     │                     │
 │                     │                     │  Setting updated    │
 │                     │                     │<────────────────────┤
 │                     │                     │                     │
 │                     │                     │  COMMIT             │
 │                     │                     ├────────────────────>│
 │                     │                     │                     │
 │                     │  200 OK             │                     │
 │                     │  { updated data }   │                     │
 │                     │<────────────────────┤                     │
 │                     │                     │                     │
 │  Success Message    │                     │                     │
 │  Refresh Table      │                     │                     │
 │<────────────────────┤                     │                     │
```

### 3. Environment Switch Flow

```
User                Frontend              Backend               Database
 │                     │                     │                     │
 │  Click "Production" │                     │                     │
 ├────────────────────>│                     │                     │
 │                     │                     │                     │
 │                     │  setState(prod)     │                     │
 │                     │                     │                     │
 │                     │  GET /api/settings  │                     │
 │                     │  ?environment=prod  │                     │
 │                     ├────────────────────>│                     │
 │                     │                     │                     │
 │                     │                     │  SELECT *           │
 │                     │                     │  FROM settings      │
 │                     │                     │  WHERE              │
 │                     │                     │  environment='prod' │
 │                     │                     │  AND (is_public OR  │
 │                     │                     │  has_valid_token)   │
 │                     │                     ├────────────────────>│
 │                     │                     │                     │
 │                     │                     │  Return rows        │
 │                     │                     │<────────────────────┤
 │                     │                     │                     │
 │                     │  200 OK             │                     │
 │                     │  [prod settings]    │                     │
 │                     │<────────────────────┤                     │
 │                     │                     │                     │
 │  Display Production │                     │                     │
 │  Settings           │                     │                     │
 │<────────────────────┤                     │                     │
```

## Component Hierarchy

```
App (layout.tsx)
├── Providers (TanStack Query)
│   └── Home Page (page.tsx)
│       ├── Header
│       │   ├── Title
│       │   └── Description
│       │
│       ├── Control Bar
│       │   ├── EnvironmentSwitch
│       │   │   ├── Development Button
│       │   │   └── Production Button
│       │   │
│       │   └── Create Button
│       │
│       ├── SettingsTable
│       │   ├── Table Header
│       │   ├── Table Body
│       │   │   └── Setting Row (for each setting)
│       │   │       ├── Key Cell
│       │   │       ├── Value Cell (JSON)
│       │   │       ├── Environment Badge
│       │   │       ├── Visibility Badge
│       │   │       └── Actions
│       │   │           ├── History Button
│       │   │           ├── Edit Button
│       │   │           └── Delete Button
│       │   │
│       │   └── Loading/Empty State
│       │
│       ├── SettingForm (Modal)
│       │   ├── Form Fields
│       │   │   ├── Key Input
│       │   │   ├── Environment Select
│       │   │   ├── Value Textarea (JSON)
│       │   │   └── Is Public Checkbox
│       │   │
│       │   └── Actions
│       │       ├── Cancel Button
│       │       └── Submit Button
│       │
│       └── HistoryModal
│           ├── Modal Header
│           ├── History List
│           │   └── History Entry (for each change)
│           │       ├── Changed By
│           │       ├── Changed At
│           │       ├── Previous Value
│           │       └── New Value
│           │
│           └── Close Button
```

## Database Schema Relationships

```
┌─────────────────────────────────────────┐
│            settings                     │
├─────────────────────────────────────────┤
│ id (PK)                    uuid         │
│ key                        varchar(255) │
│ environment                enum         │
│ value                      jsonb        │
│ is_public                  boolean      │
│ created_at                 timestamp    │
│ updated_at                 timestamp    │
│                                         │
│ UNIQUE(key, environment)                │
└──────────────┬──────────────────────────┘
               │
               │ 1:N
               │ ON DELETE CASCADE
               │
┌──────────────▼──────────────────────────┐
│        settings_history                 │
├─────────────────────────────────────────┤
│ id (PK)                    uuid         │
│ setting_id (FK)            uuid         │
│ previous_value             jsonb        │
│ new_value                  jsonb        │
│ changed_by                 varchar(255) │
│ changed_at                 timestamp    │
└─────────────────────────────────────────┘
```

## Monorepo Package Dependencies

```
┌─────────────────────────────────────────┐
│         Root Workspace                  │
│         (pnpm-workspace.yaml)           │
└───────────┬─────────────────────────────┘
            │
            ├─────────────────────────────┐
            │                             │
┌───────────▼──────────┐     ┌───────────▼──────────┐
│   apps/backend       │     │   apps/frontend      │
│   (NestJS)           │     │   (Next.js)          │
│                      │     │                      │
│   Dependencies:      │     │   Dependencies:      │
│   - @settings-       │     │   - @settings-       │
│     platform/types ──┼─────┼──>  platform/types   │
│   - TypeORM          │     │   - TanStack Query   │
│   - PostgreSQL       │     │   - React Hook Form  │
└──────────────────────┘     └──────────────────────┘
            │
            │
┌───────────▼──────────┐
│  packages/types      │
│  (Shared Types)      │
│                      │
│  Exports:            │
│  - Environment       │
│  - Setting           │
│  - SettingHistory    │
│  - DTOs              │
└──────────────────────┘
```

## Docker Network Architecture

```
┌────────────────────────────────────────────────────┐
│              Docker Network                        │
│              (settings-network)                    │
│                                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌─────────┐ │
│  │   Frontend   │  │   Backend    │  │ Postgres│ │
│  │              │  │              │  │         │ │
│  │ Port: 3000   │  │ Port: 3001   │  │Port:5432│ │
│  │              │  │              │  │         │ │
│  │ Depends on:  │  │ Depends on:  │  │Health   │ │
│  │ - backend    │  │ - postgres   │  │Check    │ │
│  └──────┬───────┘  └──────┬───────┘  └────┬────┘ │
│         │                 │                │      │
└─────────┼─────────────────┼────────────────┼──────┘
          │                 │                │
          │                 │                │
      localhost:3000    localhost:3001   localhost:5432
          │                 │                │
          └─────────────────┴────────────────┘
                    Host Machine
```

## Request/Response Flow

### GET Settings Request
```
1. User clicks environment switch
2. Frontend: setState(environment)
3. Frontend: TanStack Query detects state change
4. Frontend: Calls settingsApi.getAll(environment)
5. Frontend: Adds x-api-token header
6. Backend: Receives GET /api/settings?environment=X
7. Backend: Validates token (if present)
8. Backend: Calls SettingsService.findAll(environment, includePrivate)
9. Backend: TypeORM builds query with WHERE clause
10. Database: Executes SELECT with index scan
11. Database: Returns rows
12. Backend: Transforms to DTOs
13. Backend: Returns JSON response
14. Frontend: TanStack Query caches response
15. Frontend: Updates UI with new data
```

### UPDATE Setting Request (with Transaction)
```
1. User edits setting and submits
2. Frontend: Validates JSON format
3. Frontend: Calls settingsApi.update(id, data)
4. Frontend: Adds x-api-token header
5. Backend: Receives PATCH /api/settings/:id
6. Backend: ApiTokenGuard validates token
7. Backend: Calls SettingsService.update(id, data, changedBy)
8. Backend: Creates QueryRunner
9. Backend: Starts transaction
10. Database: BEGIN TRANSACTION
11. Backend: SELECT current setting (with row lock)
12. Database: Returns current row
13. Backend: INSERT into settings_history
14. Database: Inserts history record
15. Backend: UPDATE settings
16. Database: Updates setting row
17. Backend: Commits transaction
18. Database: COMMIT
19. Backend: Returns updated setting
20. Frontend: TanStack Query invalidates cache
21. Frontend: Refetches settings
22. Frontend: Updates UI
```

## Security Layers

```
┌─────────────────────────────────────────┐
│           User Request                  │
└───────────────┬─────────────────────────┘
                │
┌───────────────▼─────────────────────────┐
│        CORS Middleware                  │
│  - Check origin                         │
│  - Validate headers                     │
└───────────────┬─────────────────────────┘
                │
┌───────────────▼─────────────────────────┐
│      Validation Pipe                    │
│  - Validate DTO structure               │
│  - Transform types                      │
│  - Whitelist properties                 │
└───────────────┬─────────────────────────┘
                │
┌───────────────▼─────────────────────────┐
│      API Token Guard                    │
│  - Check x-api-token header             │
│  - Validate against env variable        │
│  - Reject if invalid                    │
└───────────────┬─────────────────────────┘
                │
┌───────────────▼─────────────────────────┐
│      Controller Handler                 │
│  - Execute business logic               │
└───────────────┬─────────────────────────┘
                │
┌───────────────▼─────────────────────────┐
│      Database Query                     │
│  - Parameterized queries (TypeORM)      │
│  - No SQL injection                     │
└─────────────────────────────────────────┘
```
