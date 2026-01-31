# Settings Platform - Платформа управления настройками

Полнофункциональная монорепо платформа для управления настройками приложения с поддержкой разных окружений (development, production) и полной историей изменений.

## 🚀 Быстрый старт

### Запуск через Docker (рекомендуется)

```bash
# 1. Запустите все сервисы
pnpm docker:up

# 2. Откройте в браузере
# Frontend: http://localhost:3000
# Backend API: http://localhost:3001
```

### Остановка

```bash
pnpm docker:down
```

## 📋 Основные возможности

- ✅ Управление настройками для разных окружений (development/production)
- ✅ Публичные и приватные настройки с API токеном
- ✅ Полная история изменений с транзакциями
- ✅ Современный UI с обновлением в реальном времени
- ✅ Композитный уникальный индекс (key + environment)
- ✅ Оптимизированные индексы базы данных
- ✅ Docker контейнеризация

## 🛠️ Технологии

- **Frontend**: Next.js 14 (App Router), React, TanStack Query, Tailwind CSS
- **Backend**: NestJS, TypeORM, PostgreSQL
- **Monorepo**: pnpm workspaces
- **Контейнеризация**: Docker, Docker Compose

## 📊 Тестовые данные

База данных автоматически заполняется 10 тестовыми настройками:
- 5 настроек для development окружения
- 5 настроек для production окружения
- Смесь публичных и приватных настроек

## 🔑 Аутентификация

- **Токен**: `secret-token-123`
- **Заголовок**: `x-api-token`
- **Требуется для**: Создание, обновление, удаление, история, приватные настройки

## 📖 API Endpoints

### Публичные (без токена для публичных настроек)
- `GET /api/settings?environment=development` - Получить все настройки
- `GET /api/settings/:key?environment=development` - Получить конкретную настройку

### Защищенные (требуют заголовок `x-api-token`)
- `POST /api/settings` - Создать настройку
- `PATCH /api/settings/:id` - Обновить настройку
- `DELETE /api/settings/:id` - Удалить настройку
- `GET /api/settings/:id/history` - Получить историю изменений

## 🎯 Использование UI

1. **Просмотр настроек:**
   - Переключайтесь между Development и Production окружениями
   - Видите все настройки для выбранного окружения

2. **Создание настройки:**
   - Нажмите кнопку "Create Setting"
   - Заполните форму:
     - Key: `my_setting`
     - Environment: `development`
     - Value: `{"test": "value"}` (JSON формат)
     - Public: отметьте для публичной настройки
   - Нажмите "Create"

3. **Редактирование:**
   - Нажмите "Edit" на любой настройке
   - Измените значение или видимость
   - Нажмите "Update"

4. **Просмотр истории:**
   - Нажмите "History" на любой настройке
   - Увидите все изменения с предыдущими и новыми значениями

5. **Удаление:**
   - Нажмите "Delete" на любой настройке
   - Подтвердите удаление

## 💻 Полезные команды

```bash
# Запуск в dev режиме (локально, без Docker)
pnpm dev

# Сборка всех приложений
pnpm build

# Docker команды
pnpm docker:up          # Запустить с пересборкой
pnpm docker:down        # Остановить и удалить контейнеры
pnpm docker:rebuild     # Быстрая пересборка

# Логи
pnpm logs              # Все логи
pnpm logs:backend      # Только backend
pnpm logs:frontend     # Только frontend

# Миграции
pnpm migrate           # Запустить миграции в Docker
```

## 🔍 Проверка работоспособности

### Проверка контейнеров
```bash
docker ps

# Должны быть запущены:
# - settings-db (postgres)
# - settings-backend (nestjs)
# - settings-frontend (nextjs)
```

### Проверка API
```bash
# Получить все настройки (с токеном)
curl -H "x-api-token: secret-token-123" \
  http://localhost:3001/api/settings?environment=development

# Создать настройку
curl -X POST http://localhost:3001/api/settings \
  -H "Content-Type: application/json" \
  -H "x-api-token: secret-token-123" \
  -d '{
    "key": "test_key",
    "environment": "development",
    "value": {"test": "value"},
    "is_public": true
  }'
```

## 📁 Структура проекта

```
settings-ai/
├── apps/
│   ├── backend/          # NestJS API
│   └── frontend/         # Next.js 14
├── packages/
│   └── types/            # Общие TypeScript типы
├── docker-compose.yml    # Docker оркестрация
└── README.md
```

## 🗄️ Схема базы данных

### Таблица settings
- Композитный уникальный индекс: `UNIQUE(key, environment)`
- Позволяет одинаковый ключ для разных окружений
- Запрещает дубликаты в одном окружении

### Таблица settings_history
- Внешний ключ к settings с CASCADE delete
- Хранит все изменения с предыдущими и новыми значениями
- Индекс для быстрого поиска истории

## 🔧 Решение проблем

### Backend не запускается
```bash
# Проверьте логи
docker logs settings-backend

# Пересоздайте базу данных
pnpm docker:down
docker volume rm settings-ai_postgres_data
pnpm docker:up
```

### Порты заняты
```bash
# Найдите процесс
lsof -i :3000

# Или измените порты в docker-compose.yml
```

Подробнее см. [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)

## 📚 Документация

- [README.md](./README.md) - Полная документация (English)
- [QUICKSTART.md](./QUICKSTART.md) - Быстрый старт
- [FIX_401_ERROR.md](./FIX_401_ERROR.md) - Исправление ошибки 401
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Решение проблем
- [TECHNICAL_DETAILS.md](./TECHNICAL_DETAILS.md) - Технические детали
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Архитектура системы

## ✨ Ключевые особенности реализации

### 1. Композитный уникальный индекс
Позволяет:
- ✅ `api_url` в development
- ✅ `api_url` в production

Запрещает:
- ❌ Дубликат `api_url` в development

### 2. Транзакционная история
При каждом обновлении:
1. Читается текущее значение
2. Записывается в историю
3. Обновляется настройка

Все операции выполняются атомарно в одной транзакции.

### 3. Публичные vs Приватные настройки
- **Публичные**: Видны всем (например, `api_url`, `max_connections`)
- **Приватные**: Требуют API токен (например, `database_url`, `api_key`)

## 🎉 Статус проекта

**Статус**: ✅ ГОТОВО К ИСПОЛЬЗОВАНИЮ

Все требования реализованы:
- ✅ Монорепо с pnpm workspaces
- ✅ NestJS backend с TypeORM
- ✅ Next.js 14 frontend с App Router
- ✅ PostgreSQL с оптимизированной схемой
- ✅ Docker контейнеризация
- ✅ Транзакционная история
- ✅ Композитный уникальный индекс
- ✅ API токен аутентификация
- ✅ Современный UI со всеми функциями
- ✅ Полная документация

Проект запускается одной командой: `pnpm docker:up`

## 📄 Лицензия

MIT
