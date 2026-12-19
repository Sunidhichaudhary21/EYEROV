# EyeROV Equipment Tracker

A full-stack MERN application for real-time industrial equipment management, built as a take-home assignment for **EyeROV's Full Stack Developer** position.

Operators can sign in securely, manage equipment records (including images) persisted in **MongoDB**, analyze fleet status with interactive visualizations, export filtered data to CSV, and see **instant real-time updates across multiple open browser tabs without refreshing** via **Socket.IO**.

---

## Demo Login Credentials

Access is restricted to the single operator account configured in `server/.env` (public registration is disabled by default). Use these credentials to sign in:

| Field | Value |
| --- | --- |
| **Email** | `admin@eyerov.com` |
| **Password** | `EyeROV@2026` |

> You can change `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` inside `server/.env` at any time. Restarting the backend automatically updates and re-hashes the account in MongoDB and invalidates sessions from any previous email.

---

## 1. Project Overview

EyeROV Equipment Tracker features a modern industrial operations dashboard built with a deep navy navigation sidebar and a crisp light workspace. The **Dashboard** view (`/`) displays KPI sparkline cards and a 3-column analytics row (status donut chart, live activity feed, and type breakdown bars), while the **All Equipment**, **Available**, **In Use**, and **Maintenance** views open directly into the full-width equipment table.

All equipment data is stored in MongoDB through a RESTful Express API, secured by `httpOnly` JWT cookie authentication, and synchronized live via authenticated Socket.IO connections.

---

## 2. Features

- **Full Equipment CRUD with Images** — Create, view, edit, and delete equipment records backed by MongoDB & Mongoose. Upload images directly (auto-resized on the client to `400×400px` for fast storage & Socket.IO sync) or paste an `http/https` image URL, with thumbnail fallback icons and a full-size **lightbox preview**.
- **Real-Time Multi-Tab Sync (Socket.IO)** — Add, update, or delete equipment in one browser tab and watch every other connected tab update instantaneously with **zero page refresh**.
- **Live Row Flash & Activity Feed** — Remotely created or updated rows briefly flash emerald/blue with a pulsing **`NEW`** / **`LIVE`** badge, while updating the **Recent Activity** card and navbar notification bell.
- **Connection Status & Auto-Resync** — Navbar indicator displays `Live`, `Reconnecting`, `Offline`, or `Disconnected` and silently refetches MongoDB data upon reconnection.
- **Dashboard Analytics** *(shown only on `/`)*:
  - **4 KPI Stat Cards** with smooth SVG area sparklines (`Total`, `Available`, `In Use`, `Maintenance`) calculated from the **complete** MongoDB dataset.
  - **Fleet Status Distribution Donut Chart** — interactive SVG donut chart with exact counts and percentages (click segments/legend to filter).
  - **Recent Activity Feed** — seeded from recent MongoDB records and updated live on Socket.IO events.
  - **Equipment by Type Bars** — horizontal breakdown grouped dynamically by equipment type (click any bar to filter).
- **Focused Status Views** — `/equipment`, `/equipment/available`, `/equipment/in-use`, and `/equipment/maintenance` render the clean full-width table without analytics clutter.
- **Search, Filter, Pagination & Quick Status** — Global `Ctrl + K` / `⌘ + K` search bar, inline table search, type filter, status filter, Clear button, inline status dropdown, and pagination (`6` records per page).
- **Export to CSV** — Download currently filtered equipment records as a dated, Excel-friendly CSV (`eyerov-equipment-YYYY-MM-DD.csv`) with formula-injection protection.
- **Validation & Duplicate Prevention** — Client and server validation plus a case-insensitive MongoDB unique index on `{ name, type }`.
- **Single-Account Env Authentication** — `bcryptjs` password hashing, `httpOnly` JWT cookies protecting both REST routes and Socket.IO handshakes, disabled public registration (`403` when `ALLOW_PUBLIC_REGISTRATION=false`), and a clean `GET /api/auth/session` endpoint that prevents noisy `401` console errors on `/login`.
- **Responsive Design** — Desktop sidebar, tablet layout, and mobile slide-over navigation drawer with delete confirmation dialogs, toast notifications, loading spinners, and empty states.
- **Docker Ready** — Multi-stage Dockerfiles and `docker-compose.yml` with Nginx reverse proxying and persistent MongoDB storage.

---

## 3. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, JavaScript (ESM), Tailwind CSS 3, Axios, React Router DOM 6, Lucide React |
| **Backend** | Node.js (22+), Express.js 4, Cookie-Parser, CORS, Morgan, dotenv |
| **Database** | MongoDB, Mongoose 8 |
| **Real-Time** | Socket.IO 4, Socket.IO Client 4 |
| **Auth** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Deployment** | Docker, Docker Compose, Nginx 1.27 |

---

## 4. Folder Structure

```text
eyerov-equipment-tracker/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── ConnectionIndicator.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── EquipmentByTypeCard.jsx
│   │   │   ├── EquipmentModal.jsx
│   │   │   ├── EquipmentTable.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   ├── FleetDonutCard.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── RecentActivityCard.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── ToastContainer.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── EquipmentContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useEquipment.js
│   │   │   ├── useSocket.js
│   │   │   └── useToast.js
│   │   ├── layouts/
│   │   │   └── DashboardLayout.jsx
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── NotFoundPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── equipmentService.js
│   │   │   └── socketService.js
│   │   ├── utils/
│   │   │   ├── constants.js
│   │   │   ├── exportCsv.js
│   │   │   ├── formatDate.js
│   │   │   ├── imageUtils.js
│   │   │   └── validation.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile
│   ├── index.html
│   ├── nginx.conf
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   ├── cors.js
│   │   ├── db.js
│   │   └── env.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── equipmentController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorHandler.js
│   │   └── validateObjectId.js
│   ├── models/
│   │   ├── Equipment.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── equipmentRoutes.js
│   ├── sockets/
│   │   └── equipmentSocket.js
│   ├── utils/
│   │   ├── apiError.js
│   │   ├── asyncHandler.js
│   │   ├── ensureAdminUser.js
│   │   ├── generateToken.js
│   │   ├── seed.js
│   │   └── validators.js
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 5. Installation Instructions

### Prerequisites
- **Node.js** `>= 18` (tested on Node `22.x`)
- **npm** `>= 9`
- **MongoDB** `>= 6` (local MongoDB Community Server or MongoDB Atlas), **or** Docker Desktop

### Install Dependencies

```bash
cd eyerov-equipment-tracker

# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

---

## 6. Environment Variables

### Backend (`server/.env`)

Copy `server/.env.example` to `server/.env` and update values as needed:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/eyerov_equipment_tracker
JWT_SECRET=replace_with_a_strong_random_secret_min_32_chars
JWT_EXPIRES_IN=7d
COOKIE_NAME=eyerov_token
COOKIE_SECURE=false
CLIENT_URL=http://localhost:5173,http://localhost:3000

# Single authorized login credentials (only this account can sign in)
ADMIN_NAME=EyeROV Admin
ADMIN_EMAIL=admin@eyerov.com
ADMIN_PASSWORD=EyeROV@2026
ALLOW_PUBLIC_REGISTRATION=false
```

| Variable | Description |
| --- | --- |
| `PORT` | Port for the Express & Socket.IO server (`5000` default) |
| `NODE_ENV` | `development` or `production` |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWTs (minimum 16 characters; use 32+ in production) |
| `JWT_EXPIRES_IN` | JWT & cookie lifetime (e.g., `7d`) |
| `COOKIE_NAME` | Name of the `httpOnly` auth cookie (`eyerov_token`) |
| `COOKIE_SECURE` | Set to `true` when serving over HTTPS; keep `false` for local HTTP / Docker localhost |
| `CLIENT_URL` | Comma-separated list of allowed CORS origins |
| `ADMIN_NAME` | Display name for the single authorized operator account |
| `ADMIN_EMAIL` | Only allowed login email when `ALLOW_PUBLIC_REGISTRATION=false` (auto-provisioned in MongoDB on startup) |
| `ADMIN_PASSWORD` | Password for `ADMIN_EMAIL` (bcrypt-hashed in MongoDB; changing it and restarting updates the stored hash) |
| `ALLOW_PUBLIC_REGISTRATION` | Keep `false` to restrict access strictly to `ADMIN_EMAIL` / `ADMIN_PASSWORD`; set `true` to re-enable `POST /api/auth/register` |

### Frontend (`client/.env`)

Leave both values blank when using Vite's dev proxy or Docker Nginx reverse proxy (recommended for same-origin `httpOnly` cookies):

```env
VITE_API_URL=
VITE_SOCKET_URL=
```

---

## 7. How to Start the Backend

```bash
cd server
npm run dev      # Development mode with auto-reload (node --watch)
# or
npm start        # Production mode
```

Verify startup:
- Console prints `[MongoDB] Connected successfully` and `[Auth] Authorized login account ready: admin@eyerov.com`.
- `GET http://localhost:5000/api/health` returns `{ "success": true, "status": "ok", "database": "connected", ... }`.

> **Note:** After editing `server/.env` (or if running via `npm start`), restart the backend process (`Ctrl + C`, then rerun `npm run dev` / `npm start`) so changes take effect.

---

## 8. How to Start the Frontend

```bash
cd client
npm run dev
```

Open `http://localhost:5173` and sign in with:
- **Email:** `admin@eyerov.com`
- **Password:** `EyeROV@2026`

Vite proxies `/api` and `/socket.io` (including WebSocket upgrades) to `http://localhost:5000` automatically.

---

## 9. MongoDB Setup

### Option A: Local MongoDB Community Server
1. Ensure MongoDB is installed and running on `127.0.0.1:27017`.
2. Set `MONGO_URI=mongodb://127.0.0.1:27017/eyerov_equipment_tracker` in `server/.env`.

### Option B: MongoDB Atlas
1. Create a free cluster in MongoDB Atlas and copy the connection string.
2. Replace `MONGO_URI` in `server/.env` with your Atlas SRV URI.

### Option C: Optional Sample Seed Data
The app contains no hardcoded mock data. To quickly populate 10 sample EyeROV records for a demo:

```bash
cd server
npm run seed
```

The seed script is idempotent — running it multiple times safely skips existing records.

---

## 10. API Documentation

Base URL: `/api` (JSON body limit: `2mb` to accommodate resized base64 equipment images).

### Health Check
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & MongoDB health status (`200` connected, `503` degraded) |

### Authentication
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Public | Authenticate authorized operator and set `httpOnly` JWT cookie (`200`) |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie (`200`) |
| `GET` | `/api/auth/session` | Public | Check current session (`200 { authenticated: true/false, user }`) without triggering a `401` console error |
| `GET` | `/api/auth/me` | Required | Return the currently authenticated user (`200` / `401`) |
| `POST` | `/api/auth/register` | Public* | Disabled (`403`) by default when `ALLOW_PUBLIC_REGISTRATION=false` |

**Login Request Body**
```json
{
  "email": "admin@eyerov.com",
  "password": "EyeROV@2026"
}
```

### Equipment (Protected Routes)
All equipment routes require a valid `eyerov_token` cookie (or `Authorization: Bearer <token>` header for API clients).

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/equipment` | Fetch all equipment records. Optional query params: `?search=&type=&status=` |
| `GET` | `/api/equipment/:id` | Fetch a single equipment record by MongoDB ObjectId |
| `POST` | `/api/equipment` | Create a new equipment record (emits `equipment:created`) |
| `PUT` | `/api/equipment/:id` | Update equipment fields/status/image (emits `equipment:updated`) |
| `DELETE` | `/api/equipment/:id` | Delete an equipment record (emits `equipment:deleted`) |

**Equipment Schema**
```json
{
  "_id": "6763ab12f0c1d2e3f4567890",
  "name": "EyeROV TUNA #01",
  "type": "ROV",
  "status": "Available",
  "imageUrl": "data:image/jpeg;base64,...",
  "createdAt": "2026-12-19T08:30:00.000Z",
  "updatedAt": "2026-12-19T08:30:00.000Z"
}
```

- **Allowed `status` values:** `Available` | `In Use` | `Maintenance`
- **Optional `imageUrl`:** `""`, valid `http://` / `https://` URL, or `data:image/(png|jpeg|jpg|webp|gif);base64,...` (max `700 KB`)

**HTTP Error Status Codes**
- `400 Bad Request` — Invalid ObjectId, malformed JSON, or validation error
- `401 Unauthorized` — Missing, invalid, or expired JWT session (or non-authorized email)
- `403 Forbidden` — Public registration disabled or blocked CORS origin
- `404 Not Found` — Equipment record or route not found
- `409 Conflict` — Duplicate `{ name, type }` equipment record (case-insensitive)
- `503 Service Unavailable` — MongoDB connectivity issue

---

## 11. Socket.IO Event Documentation

Socket.IO connections are authenticated during the handshake using the `eyerov_token` cookie (or `auth.token` / `Authorization` header). Events are emitted **only after** MongoDB operations succeed.

| Event Name | Direction | Payload | Trigger |
| --- | --- | --- | --- |
| `equipment:created` | Server → Clients | Full created Equipment document | After `POST /api/equipment` succeeds |
| `equipment:updated` | Server → Clients | Full updated Equipment document | After `PUT /api/equipment/:id` succeeds |
| `equipment:deleted` | Server → Clients | `{ _id: string, id: string }` | After `DELETE /api/equipment/:id` succeeds |

### Real-Time Safeguards
- Listeners are registered inside `useEffect` and cleaned up with `socket.off()` (safe under React StrictMode).
- Upsert-by-`_id` prevents duplicate rows when receiving events.
- Remote mutations trigger a `2.5s` row flash highlight (`NEW` / `LIVE` badge) and update the activity feed + notification bell.
- Reconnecting silently refetches `GET /api/equipment` to stay synchronized with MongoDB.

---

## 12. Docker Setup

Start MongoDB, Backend API, and React/Nginx Frontend with one command:

```bash
cd eyerov-equipment-tracker
docker compose up --build
```

Services started:
- **Frontend (Nginx):** `http://localhost:3000` (proxies `/api` and WebSocket `/socket.io` to `backend:5000`)
- **Backend (Express + Socket.IO):** `http://localhost:5000`
- **MongoDB (persistent volume `mongo_data`):** `mongodb://localhost:27017`

Default Docker login credentials: `admin@eyerov.com` / `EyeROV@2026` (override `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `JWT_SECRET` in a root `.env` file or shell environment for production).

To stop containers while keeping MongoDB data:
```bash
docker compose down
```

To stop and remove persisted data:
```bash
docker compose down -v
```

---

## 13. Testing Instructions

1. **Authentication & Protected Routes**
   - Visit `/` while signed out → redirects cleanly to `/login` (no `401` console error).
   - Attempt login with a wrong email or password → returns `401 Invalid email or password.`
   - Attempt `POST /api/auth/register` → returns `403` (public registration disabled).
   - Sign in with `admin@eyerov.com` / `EyeROV@2026` → redirects to Dashboard with green **Live** badge.
   - Refresh the browser → session persists via `httpOnly` cookie.
   - Click **Logout** → clears cookie, disconnects socket, redirects to `/login`.
2. **Equipment CRUD, Images & Validation**
   - Click **+ Add Equipment** → submit empty form to verify inline validation.
   - Add an item with an uploaded image (or direct `https://` image URL) → confirm thumbnail appears and clicking it opens the full-size lightbox preview.
   - Try adding the same name & type (any case) → returns `409 Conflict`.
   - Edit fields/status/image via the Edit modal and test the inline quick-status dropdown.
   - Delete an item → confirm dialog removes the record from MongoDB and updates stats/charts.
3. **Views, Filters, Stats & CSV Export**
   - Confirm KPI sparkline cards and the 3 analytics cards appear only on **Dashboard** (`/`) and not on **All Equipment**, **Available**, **In Use**, or **Maintenance**.
   - Press **`Ctrl + K`** to focus search; filter by type, status, or by clicking donut/bar segments; confirm KPI counts still reflect the **complete** MongoDB dataset.
   - Click **Export CSV** → downloads the currently filtered records.
4. **Real-Time Multi-Tab Test (Socket.IO)**
   - Open the app in **Tab 1** and **Tab 2** side by side.
   - Add equipment (with an image) in Tab 1 → appears immediately in Tab 2 with a green flash + **`NEW`** badge.
   - Change status in Tab 1 → updates immediately in Tab 2 with a blue flash + **`LIVE`** badge, updating the donut chart, activity feed, and notification bell.
   - Delete equipment in Tab 1 → disappears immediately from Tab 2.
5. **Reconnection & Error Handling**
   - Stop the backend temporarily → indicator switches to **Offline / Reconnecting**; restart it → returns to **Live** and resynchronizes automatically.
   - Call `/api/equipment/invalid-id` → returns `400`; call `/api/equipment` unauthenticated → returns `401`; stop MongoDB and call `/api/health` → returns `503`.
