# IT-Куб — Backend API

Node.js + Express + PostgreSQL + JWT

## Быстрый старт

### 1. Создайте `.env`
```bash
cp .env.example .env
```
Заполните `DATABASE_URL` своей строкой подключения PostgreSQL:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/itcube
```

### 2. Создайте базу данных
```sql
CREATE DATABASE itcube;
```

### 3. Запустите миграции (создание таблиц)
```bash
npm run migrate
```

### 4. Заполните тестовыми данными
```bash
npm run seed
```

### 5. Запустите сервер
```bash
npm run dev       # режим разработки (с hot-reload)
npm start         # продакшн (после npm run build)
```

Сервер запустится на `http://localhost:3000`

---

## API Endpoints

### Auth
| Метод | URL | Описание |
|---|---|---|
| POST | `/api/auth/admin/login` | Вход администратора |
| POST | `/api/auth/captain/login` | Вход капитана (→ OTP) |
| POST | `/api/auth/captain/verify-otp` | Подтверждение OTP |
| GET  | `/api/auth/me` | Текущий пользователь |

### Events
| Метод | URL | Доступ |
|---|---|---|
| GET    | `/api/events` | Public |
| GET    | `/api/events/:slug` | Public |
| POST   | `/api/events` | Admin |
| PATCH  | `/api/events/:id/close` | Admin |
| DELETE | `/api/events/:id` | Admin |

### Teams
| Метод | URL | Доступ |
|---|---|---|
| GET    | `/api/teams` | Admin |
| GET    | `/api/teams/me` | Captain |
| GET    | `/api/teams/export` | Admin (→ CSV) |
| POST   | `/api/teams/register` | Public |
| PATCH  | `/api/teams/:id` | Captain / Admin |
| PATCH  | `/api/teams/:id/status` | Admin |
| DELETE | `/api/teams/:id` | Admin |

### Invite Codes
| Метод | URL | Доступ |
|---|---|---|
| GET    | `/api/codes/event/:eventId` | Admin |
| POST   | `/api/codes/generate` | Admin |
| POST   | `/api/codes/manual` | Admin |
| DELETE | `/api/codes/:id` | Admin |

---

## Тестовые данные (после seed)

| Роль | Логин | Пароль |
|---|---|---|
| Администратор | `admin` | `admin123` |
| Капитан | `team_neuralforce_42` | `Qw3rty!9x` |

---

## Email (OTP)

Если `SMTP_*` переменные **не заполнены** — OTP код выводится в консоль сервера.  
Для продакшна настройте Gmail App Password или любой SMTP.
