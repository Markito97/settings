# Technical Implementation Details

## Database Design

### Composite Unique Constraint
```sql
ALTER TABLE "settings" ADD CONSTRAINT "UQ_settings_key_environment" 
UNIQUE ("key", "environment")
```

**Purpose:** Allows the same key to exist in different environments while preventing duplicates within the same environment.

**Example:**
- ✅ `api_url` in `development`
- ✅ `api_url` in `production`
- ❌ Duplicate `api_url` in `development`

### Indexes for Performance

1. **Composite Index on (key, environment):**
```sql
CREATE INDEX "idx_settings_key_env" ON "settings" ("key", "environment")
```
Optimizes queries that filter by key and environment.

2. **Partial Index for Public Settings:**
```sql
CREATE INDEX "idx_settings_public" ON "settings" ("is_public") 
WHERE "is_public" = true
```
Optimizes queries that filter only public settings (smaller index, faster queries).

3. **History Index:**
```sql
CREATE INDEX "idx_history_setting" ON "settings_history" 
("setting_id", "changed_at" DESC)
```
Optimizes history queries, sorted by most recent changes first.

## Transaction Management

### Atomic Updates with History

The `SettingsService.update()` method uses TypeORM's QueryRunner for transaction management:

```typescript
const queryRunner = this.dataSource.createQueryRunner();
await queryRunner.connect();
await queryRunner.startTransaction();

try {
  // 1. Read current setting
  const currentSetting = await queryRunner.manager.findOne(Setting, { where: { id } });
  
  // 2. Create history record
  const history = queryRunner.manager.create(SettingHistory, {
    setting_id: id,
    previous_value: currentSetting.value,
    new_value: updateDto.value,
    changed_by: changedBy,
  });
  await queryRunner.manager.save(SettingHistory, history);
  
  // 3. Update setting
  currentSetting.value = updateDto.value;
  const updatedSetting = await queryRunner.manager.save(Setting, currentSetting);
  
  await queryRunner.commitTransaction();
  return updatedSetting;
} catch (error) {
  await queryRunner.rollbackTransaction();
  throw error;
} finally {
  await queryRunner.release();
}
```

**Benefits:**
- All operations succeed or fail together
- No partial updates
- History is always consistent with current state

## Authentication & Authorization

### API Token Guard

```typescript
@Injectable()
export class ApiTokenGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const token = request.headers['x-api-token'];
    const validToken = this.configService.get<string>('API_TOKEN');

    if (!token || token !== validToken) {
      throw new UnauthorizedException('Invalid or missing API token');
    }
    return true;
  }
}
```

### Access Control

**Public Settings (is_public = true):**
- Accessible without token
- Suitable for: API URLs, connection limits, feature flags

**Private Settings (is_public = false):**
- Require valid API token
- Suitable for: Database URLs, API keys, secrets

**Implementation in Controller:**
```typescript
@Get()
async findAll(
  @Query('environment') environment: Environment,
  @Headers('x-api-token') apiToken?: string,
) {
  const includePrivate = !!apiToken && apiToken === process.env.API_TOKEN;
  return this.settingsService.findAll(environment, includePrivate);
}
```

## Frontend Architecture

### State Management

**TanStack Query (React Query):**
- Automatic caching
- Background refetching
- Optimistic updates
- Automatic retry on failure

```typescript
const { data: settings } = useQuery({
  queryKey: ['settings', environment],
  queryFn: () => settingsApi.getAll(environment),
})
```

### Form Handling

**React Hook Form:**
- Type-safe form validation
- Minimal re-renders
- Easy integration with UI components

```typescript
const { register, handleSubmit, formState: { errors } } = useForm<CreateSettingDto>()
```

### JSON Value Handling

Settings values are stored as JSONB in PostgreSQL and handled as JSON strings in the UI:

```typescript
// Parsing on submit
const parsedValue = JSON.parse(data.value)

// Display in UI
<code>{JSON.stringify(setting.value, null, 2)}</code>
```

## Docker Architecture

### Multi-stage Builds

Both frontend and backend use multi-stage Docker builds:

**Benefits:**
- Smaller production images
- Separate build and runtime dependencies
- Faster builds with layer caching

**Backend Dockerfile:**
```dockerfile
# Build stage - includes dev dependencies
FROM node:18-alpine AS builder
RUN pnpm install --frozen-lockfile
RUN pnpm build

# Production stage - only runtime dependencies
FROM node:18-alpine AS runner
COPY --from=builder /app/dist ./dist
RUN pnpm install --prod
```

### Service Dependencies

```yaml
backend:
  depends_on:
    postgres:
      condition: service_healthy  # Wait for DB health check

frontend:
  depends_on:
    - backend  # Wait for backend to start
```

### Health Checks

PostgreSQL health check ensures database is ready before backend starts:

```yaml
healthcheck:
  test: ["CMD-SHELL", "pg_isready -U admin -d settings_db"]
  interval: 10s
  timeout: 5s
  retries: 5
```

## Monorepo Structure

### pnpm Workspaces

**Benefits:**
- Shared dependencies (single node_modules at root)
- Type-safe imports between packages
- Parallel builds and dev servers

**Configuration:**
```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

### Shared Types Package

The `@settings-platform/types` package provides type safety across frontend and backend:

```typescript
// Backend
import { Environment, CreateSettingDto } from '@settings-platform/types'

// Frontend
import { Setting, SettingHistory } from '@settings-platform/types'
```

**Transpilation in Next.js:**
```javascript
// next.config.js
transpilePackages: ['@settings-platform/types']
```

## Performance Optimizations

### Database
1. Composite indexes for common queries
2. Partial indexes for filtered queries
3. JSONB for flexible value storage
4. Connection pooling (TypeORM default)

### Frontend
1. React Query caching (60s stale time)
2. Optimistic updates for better UX
3. Code splitting (Next.js automatic)
4. Static asset optimization

### Backend
1. Class-validator for DTO validation
2. Global validation pipe
3. CORS configuration
4. Efficient TypeORM queries

## Error Handling

### Backend
```typescript
// Unique constraint violation
if (error.code === '23505') {
  throw new BadRequestException('Setting already exists')
}

// Not found
if (!setting) {
  throw new NotFoundException('Setting not found')
}
```

### Frontend
```typescript
// Mutation error handling
const createMutation = useMutation({
  mutationFn: settingsApi.create,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['settings'] })
  },
  onError: (error) => {
    alert(error.message)
  },
})
```

## Migration Strategy

### TypeORM Migrations

Migrations are run automatically on backend startup via entrypoint script:

```bash
#!/bin/sh
echo "Running migrations..."
pnpm migration:run
echo "Starting application..."
node dist/main.js
```

**Migration Files:**
1. `1704000000001-CreateSettingsTable.ts` - Settings table with constraints
2. `1704000000002-CreateSettingsHistoryTable.ts` - History table with FK
3. `1704000000003-SeedSettings.ts` - Initial test data

## Security Considerations

1. **API Token Authentication:**
   - Simple token-based auth for demo
   - Production: Use JWT or OAuth2

2. **CORS Configuration:**
   - Configured for localhost development
   - Production: Restrict to specific origins

3. **Input Validation:**
   - class-validator on all DTOs
   - JSON parsing with error handling

4. **SQL Injection Prevention:**
   - TypeORM parameterized queries
   - No raw SQL with user input

5. **Environment Variables:**
   - Sensitive data in .env files
   - Not committed to git

## Scalability Considerations

### Database
- PostgreSQL supports horizontal scaling (read replicas)
- JSONB indexes for complex queries
- Connection pooling for concurrent requests

### Backend
- Stateless NestJS application
- Can run multiple instances behind load balancer
- Database connection pool shared across instances

### Frontend
- Next.js supports static generation
- Can be deployed to CDN
- API calls cached by React Query

## Future Enhancements

1. **Authentication:**
   - JWT-based authentication
   - User roles and permissions
   - Audit log with user tracking

2. **Versioning:**
   - Setting versions
   - Rollback to previous versions
   - Version comparison

3. **Validation:**
   - JSON schema validation for values
   - Custom validation rules per setting
   - Type enforcement (string, number, boolean, object)

4. **Search & Filter:**
   - Full-text search on keys
   - Advanced filtering
   - Bulk operations

5. **Export/Import:**
   - Export settings to JSON/YAML
   - Import from files
   - Environment cloning

6. **Notifications:**
   - Webhook on setting changes
   - Email notifications
   - Slack integration

7. **API Enhancements:**
   - GraphQL API
   - WebSocket for real-time updates
   - Rate limiting
