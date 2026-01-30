# Project Structure

```
settings-ai/
├── README.md                          # Project documentation
├── package.json                       # Root package.json with scripts
├── pnpm-workspace.yaml               # pnpm workspace configuration
├── docker-compose.yml                # Docker orchestration
├── .gitignore                        # Git ignore rules
├── .dockerignore                     # Docker ignore rules
│
├── apps/
│   ├── backend/                      # NestJS Backend Application
│   │   ├── src/
│   │   │   ├── main.ts              # Application entry point
│   │   │   ├── app.module.ts        # Root module
│   │   │   │
│   │   │   ├── settings/            # Settings module
│   │   │   │   ├── entities/
│   │   │   │   │   ├── setting.entity.ts
│   │   │   │   │   └── setting-history.entity.ts
│   │   │   │   ├── dto/
│   │   │   │   │   ├── create-setting.dto.ts
│   │   │   │   │   └── update-setting.dto.ts
│   │   │   │   ├── settings.controller.ts
│   │   │   │   ├── settings.service.ts
│   │   │   │   └── settings.module.ts
│   │   │   │
│   │   │   ├── auth/                # Authentication module
│   │   │   │   ├── guards/
│   │   │   │   │   └── api-token.guard.ts
│   │   │   │   └── auth.module.ts
│   │   │   │
│   │   │   └── database/            # Database configuration
│   │   │       ├── data-source.ts
│   │   │       └── migrations/
│   │   │           ├── 1704000000001-CreateSettingsTable.ts
│   │   │           ├── 1704000000002-CreateSettingsHistoryTable.ts
│   │   │           └── 1704000000003-SeedSettings.ts
│   │   │
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── nest-cli.json
│   │   ├── Dockerfile
│   │   ├── .dockerignore
│   │   └── .env.example
│   │
│   └── frontend/                     # Next.js Frontend Application
│       ├── app/
│       │   ├── layout.tsx           # Root layout
│       │   ├── page.tsx             # Home page
│       │   ├── providers.tsx        # React Query provider
│       │   └── globals.css          # Global styles
│       │
│       ├── components/              # React components
│       │   ├── EnvironmentSwitch.tsx
│       │   ├── SettingsTable.tsx
│       │   ├── SettingForm.tsx
│       │   └── HistoryModal.tsx
│       │
│       ├── lib/
│       │   ├── api.ts              # API client
│       │   └── utils.ts            # Utility functions
│       │
│       ├── package.json
│       ├── tsconfig.json
│       ├── next.config.js
│       ├── tailwind.config.ts
│       ├── postcss.config.js
│       ├── Dockerfile
│       ├── .dockerignore
│       └── .env.local.example
│
└── packages/
    └── types/                       # Shared TypeScript types
        ├── src/
        │   └── index.ts            # Type definitions
        ├── package.json
        └── tsconfig.json
```

## Key Files

### Root Level
- `pnpm-workspace.yaml` - Defines workspace packages
- `docker-compose.yml` - Orchestrates all services (postgres, backend, frontend)
- `package.json` - Root scripts for dev, build, docker commands

### Backend (`apps/backend/`)
- `src/main.ts` - NestJS bootstrap with CORS and validation
- `src/settings/settings.service.ts` - Business logic with transactions
- `src/settings/settings.controller.ts` - REST API endpoints
- `src/auth/guards/api-token.guard.ts` - API token authentication
- `src/database/migrations/` - TypeORM migrations with indexes

### Frontend (`apps/frontend/`)
- `app/page.tsx` - Main dashboard page
- `components/SettingsTable.tsx` - Settings list with CRUD actions
- `components/SettingForm.tsx` - Create/Edit modal form
- `components/HistoryModal.tsx` - Change history viewer
- `lib/api.ts` - API client with fetch wrapper

### Shared (`packages/types/`)
- `src/index.ts` - TypeScript interfaces and enums shared between frontend and backend

## Database Tables

### settings
- Composite unique constraint: `UNIQUE(key, environment)`
- Indexes: `(key, environment)`, `(is_public) WHERE is_public = true`

### settings_history
- Foreign key to settings with CASCADE delete
- Index: `(setting_id, changed_at DESC)`
