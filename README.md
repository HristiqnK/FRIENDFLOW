# FriendFlow 🗓️

**FriendFlow** — уеб приложение за организиране на социални срещи с детайлно планиране. Създай event, покани приятели, планирай програма, гласувайте заедно и разпределете задачи — всичко на едно място.

---

## 🛠️ Tech Stack

| Слой            | Технология                                  |
|-----------------|---------------------------------------------|
| **Frontend**    | React 18 + Vite + TailwindCSS               |
| **Routing**     | React Router v6                             |
| **State**       | Zustand                                     |
| **Real-time**   | Socket.io                                   |
| **HTTP Client** | Axios                                       |
| **Backend**     | Node.js + Express 5                         |
| **Database**    | PostgreSQL + Prisma ORM                     |
| **Auth**        | JWT (JSON Web Tokens) + bcrypt              |
| **Upload**      | Multer + Cloudinary                         |
| **Validation**  | Zod                                         |
| **Email**       | Nodemailer                                  |
| **UI Icons**    | Lucide React                                |
| **Notifications** | react-hot-toast                           |

---

## 📋 Как да стартираш локално

### Изисквания
- **Node.js** >= 18.0.0
- **PostgreSQL** (локална или remote база)
- **npm** или **pnpm**

### Стъпка 1 — Клонирани проекта

```bash
git clone <repository-url>
cd FriendFlow
```

### Стъпка 2 — Настрой Backend

```bash
cd server
cp .env.example .env
# Отвори .env и попълни своите стойности (виж по-долу)

npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

Сървърът ще тръгне на `http://localhost:5000`.

### Стъпка 3 — Настрой Frontend

```bash
cd client
cp .env.example .env
# Отвори .env и попълни своите стойности

npm install
npm run dev
```

Приложението ще тръгне на `http://localhost:5173`.

### Стъпка 4 — Отвори в браузъра

Отиди на `http://localhost:5173` и се регистрирай.

---

## 🔑 Environment Variables

### Server (`server/.env`)

| Променлива               | Описание                                           | Пример                                      |
|--------------------------|----------------------------------------------------|---------------------------------------------|
| `DATABASE_URL`           | Връзка към PostgreSQL база                        | `postgresql://user:pass@localhost:5432/ff` |
| `JWT_SECRET`             | Таен ключ за подписване на JWT токени             | произволен дълъг стринг                     |
| `JWT_EXPIRES_IN`         | Валидност на токена                                | `7d`                                        |
| `PORT`                   | Порт на сървъра                                    | `5000`                                      |
| `CLIENT_URL`             | URL на фронтенда (за CORS)                         | `http://localhost:5173`                     |
| `CLOUDINARY_CLOUD_NAME`  | Cloudinary име на cloud                            | от [cloudinary.com](https://cloudinary.com) |
| `CLOUDINARY_API_KEY`     | Cloudinary API ключ                                | от cloudinary dashboard                     |
| `CLOUDINARY_API_SECRET`  | Cloudinary API secret                              | от cloudinary dashboard                     |
| `SMTP_HOST`              | SMTP сървър за email покани                        | `smtp.gmail.com`                            |
| `SMTP_PORT`              | SMTP порт                                          | `587`                                       |
| `SMTP_USER`              | SMTP потребител                                    | вашият email                                |
| `SMTP_PASS`              | SMTP парола (app password за Gmail)                | app-specific password                       |

### Client (`client/.env`)

| Променлива         | Описание                             | Пример                     |
|--------------------|--------------------------------------|----------------------------|
| `VITE_API_URL`     | URL на backend API                   | `http://localhost:5000/api` |
| `VITE_SOCKET_URL`  | URL на Socket.io сървър              | `http://localhost:5000`    |

---

## 🚀 Deploy

### Backend → Railway

1. Създай нов проект в [Railway](https://railway.app/)
2. Свържи GitHub репото или pushni `server/` директорията
3. Добави **PostgreSQL** като service в Railway
4. Настрой следните environment variables в Railway:
   - `DATABASE_URL` (автоматично от Railway PostgreSQL)
   - `JWT_SECRET` — генерирай със `openssl rand -hex 32`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL` — URL на твоя Vercel deploy
   - `CLOUDINARY_*` — от Cloudinary dashboard
   - `SMTP_*` — от твоя email доставчик
5. Railway автоматично ще използва `railway.toml` за build/start команди
6. Health check: `GET /api/health`

**Backend URL:** `https://friendflow-server.up.railway.app` *(placeholder)*

### Frontend → Vercel

1. Инсталирай [Vercel CLI](https://vercel.com/cli) или използвай Vercel dashboard
2. Свържи GitHub репото
3. Настрой **Root Directory** на `client`
4. Добави environment variables:
   - `VITE_API_URL` — URL на твоя Railway backend
   - `VITE_SOCKET_URL` — URL на твоя Railway backend
5. Deploy! Vercel автоматично ще използва `vercel.json` за SPA routing

**Frontend URL:** `https://friendflow.vercel.app` *(placeholder)*

---

## 📁 Структура на проекта

```
FriendFlow/
├── client/                        # React Frontend
│   ├── src/
│   │   ├── components/            # UI компоненти
│   │   │   ├── ui/                # Базови елементи (Button, Modal, Card...)
│   │   │   ├── layout/            # Navbar, Sidebar, ProtectedRoute
│   │   │   ├── events/            # EventCard, CreateEventModal...
│   │   │   ├── plan/              # PlanSection, SectionEditor...
│   │   │   ├── polls/             # PollCard, CreatePollModal...
│   │   │   ├── tasks/             # TaskItem, TaskList...
│   │   │   └── participants/      # ParticipantsList, InviteModal...
│   │   ├── pages/                 # Страници (Landing, Login, Dashboard...)
│   │   ├── hooks/                 # Custom hooks (useAuth, useSocket...)
│   │   ├── store/                 # Zustand store (authStore, eventStore)
│   │   ├── services/              # API calls (axios services)
│   │   ├── utils/                 # Помощни функции
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vercel.json                # Vercel deploy config
│   └── vite.config.js
│
├── server/                        # Node.js Backend
│   ├── src/
│   │   ├── config/                # DB, Cloudinary, Socket.io
│   │   ├── middleware/            # Auth, Role, Upload, Validation
│   │   ├── routes/                # API route definitions
│   │   ├── controllers/           # Route handlers
│   │   └── services/              # Business logic
│   ├── prisma/
│   │   └── schema.prisma          # Database schema
│   └── railway.toml               # Railway deploy config
│
├── .env.example                   # Всички env променливи
└── README.md
```

---

## 🔐 Роли иPermissions

| Действие                        | Организатор | Участник |
|---------------------------------|-------------|----------|
| Вижда план, снимки, задачи      | ✅          | ✅       |
| Редактира секции                | ✅          | ❌       |
| Качва изображения               | ✅          | ❌       |
| Създава анкети                  | ✅          | ❌       |
| Гласува в анкети                | ✅          | ✅       |
| Затваря анкети                  | ✅          | ❌       |
| Създава задачи                  | ✅          | ❌       |
| Маркира задача като done        | ✅          | ✅ (само своите) |
| Кани нови участници              | ✅          | ❌       |
| Изтрива event                   | ✅          | ❌       |

---

## 📡 API Endpoints

### Auth
```
POST   /api/auth/register          # Регистрация
POST   /api/auth/login             # Вход
GET    /api/auth/me                # Текущ потребител
PUT    /api/auth/profile           # Редактиране на профил
```

### Events
```
GET    /api/events                 # Всички events
POST   /api/events                 # Създаване
GET    /api/events/:id             # Детайли
PUT    /api/events/:id             # Редактиране
DELETE /api/events/:id             # Изтриване
```

### Participants
```
GET    /api/events/:id/participants       # Списък
POST   /api/events/:id/invite             # Покана
POST   /api/events/join/:token            # Приемане
```

### Plan Sections
```
GET    /api/events/:id/sections           # Всички секции
POST   /api/events/:id/sections           # Нова секция
PUT    /api/events/:id/sections/:sid      # Редактиране
DELETE /api/events/:id/sections/:sid      # Изтриване
```

### Polls
```
GET    /api/events/:id/polls              # Всички анкети
POST   /api/events/:id/polls             # Нова анкета
POST   /api/events/:id/polls/:pid/vote   # Гласуване
POST   /api/events/:id/polls/:pid/close  # Затваряне
```

### Tasks
```
GET    /api/events/:id/tasks              # Всички задачи
POST   /api/events/:id/tasks             # Нова задача
PUT    /api/events/:id/tasks/:tid/status  # Смяна на статус
```

---

## 🔌 Real-time Events (Socket.io)

```
Client → Server:
  join_event_room      { eventId }
  leave_event_room     { eventId }

Server → Client:
  poll_vote_updated    { pollId, results }
  task_status_changed  { taskId, status, userId }
  new_section_added    { section }
```

---

*FriendFlow v1.0 — Организирай срещите си с лекота*
