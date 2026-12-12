# Campus Maintenance Tracker

A full-stack campus facilities operations platform built with **Next.js (App Router, TypeScript, Tailwind CSS)** and a **Flask** REST API supporting **PostgreSQL** (`Neon` / `Render`) and **MySQL**.

Includes separate, login-free **User** and **Admin** dashboards with real-time database persistence, drag-and-drop Kanban dispatch, building workload analytics, and automatic fallback between **Neon Cloud Postgres**, a **Flask API**, and **Interactive Demo Mode**.

---

## Key Features

- **Overview Portal (`/`):** Instant role switcher (`Overview`, `User Dashboard`, `Admin Dashboard`) with live campus metrics and activity feed—no login or sign-up required.
- **User Dashboard (`/user`):**
  - Quick issue reporting with one-tap **Location Presets** and **Issue Templates** (`Lighting / Power`, `Water / Plumbing`, `HVAC / Cooling`, `Projector / Lab`).
  - Live character counters (`100` chars for location, `255` chars for description) and inline validation.
  - Filter between **All Campus** tickets and **My Reports** (tickets submitted from the current browser), filter by building chips or status, and click any ticket card to view its **3-Step Repair Progress Drawer**.
- **Admin Dashboard (`/admin`):**
  - Interactive KPI summary cards (`Total`, `Open`, `In Progress`, `Resolved`) with completion rate bar.
  - Clickable **Workload by Campus Building** stacked progress bars.
  - **Drag-and-Drop Kanban Board** and **List View** with one-click status transitions (`Open` ↔ `In Progress` ↔ `Resolved`), ticket inspector drawer, and a **Log Walk-in Request** modal.
- **Triple Connection Modes (configurable via top-right settings modal):**
  1. **Neon Cloud (`/api`):** Built-in Next.js serverless API routes connected to Neon Postgres (`DATABASE_URL`).
  2. **Flask API:** Connects to a local (`http://127.0.0.1:5000`) or hosted Flask + MySQL/PostgreSQL backend.
  3. **Demo Mode:** Browser `localStorage` persistence with realistic sample campus tickets.

---

## Project Structure

```text
Campus_maintanance/
├── backend/
│   ├── app.py                        # Flask app, CORS headers, error handlers
│   ├── config.py                     # Env config (DATABASE_URL, DB_*, CORS_ORIGINS)
│   ├── database.py                   # Dual PostgreSQL / MySQL connection & auto-schema
│   ├── schema.sql                    # Local MySQL database & table creation script
│   ├── routes/maintenance_routes.py  # /health and /requests endpoints
│   ├── services/maintenance_service.py
│   └── utils/validators.py
├── frontend/
│   ├── src/app/
│   │   ├── page.tsx                  # Overview portal (/)
│   │   ├── user/page.tsx             # User Dashboard (/user)
│   │   ├── admin/page.tsx            # Admin Dashboard (/admin)
│   │   └── api/                      # Next.js serverless routes for Neon Postgres
│   ├── src/components/               # UI components, Kanban board, drawers, modals
│   ├── src/hooks/useMaintenanceData.ts
│   ├── src/lib/                      # API client, validation, Neon DB client
│   └── vercel.json                   # Vercel Next.js config
├── render.yaml                       # Render Blueprint for Flask backend
└── requirements.txt                  # Python dependencies (Flask, gunicorn, drivers)
```

---

## Local Development Setup

### Requirements
- **Backend:** Python 3.9+, MySQL 8.0+ (or PostgreSQL)
- **Frontend:** Node.js 20+, npm

### 1. Set Up Local MySQL Database (One-Time)

From the project root, create the `campus_maintenance` database and `maintenance_requests` table:

```powershell
# Windows PowerShell
Get-Content .\backend\schema.sql | mysql -u root -p
```

```bash
# macOS/Linux
mysql -u root -p < backend/schema.sql
```

### 2. Start the Flask Backend (Terminal 1)

```powershell
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt

# Set MySQL credentials (or set DATABASE_URL for PostgreSQL/MySQL URI)
$env:DB_HOST = "localhost"
$env:DB_USER = "root"
$env:DB_PASSWORD = "YOUR_MYSQL_PASSWORD"
$env:DB_NAME = "campus_maintenance"

cd backend
python app.py
```

The Flask API runs at `http://127.0.0.1:5000`. Verify it at `http://127.0.0.1:5000/health`.

### 3. Start the Next.js Frontend (Terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser:
- Overview: `http://localhost:3000/`
- User Dashboard: `http://localhost:3000/user`
- Admin Dashboard: `http://localhost:3000/admin`

---

## Deploying on Vercel (Frontend + Neon Cloud Postgres)

1. Push the repository to GitHub (`main` or `v2/live-database`).
2. In the [Vercel Dashboard](https://vercel.com/new), import the repository and set **Root Directory** to `frontend`.
3. In your Vercel project's **Storage** tab, add **Neon (Serverless Postgres)** and connect it to **Production** and **Preview** environments (this automatically injects `DATABASE_URL` and `POSTGRES_URL`).
4. Deploy—the built-in `/api/health`, `/api/requests`, and `/api/requests/[id]/status` routes automatically create the `maintenance_requests` table on first run.

---

## Deploying the Flask Backend on Render (Optional)

This repository includes [render.yaml](file:///c:/Users/T%20G%20S%20Sri%20Ram/Downloads/Campus_maintanance/render.yaml) to deploy `backend/` on Render's free tier:

1. In [Render Dashboard](https://dashboard.render.com/), click **New +** → **Blueprint** and select `tgssriram8719/campus_maintenance` (branch `v2/live-database`).
2. Render configures:
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn --chdir backend app:app --bind 0.0.0.0:$PORT`
   - **Health Check Path:** `/health`
3. Add **`DATABASE_URL`** in Render Environment Variables using a cloud SQL URI (`postgresql://...` from Neon/Render or `mysql://...` from Aiven/Railway).
4. Once live, paste the `https://....onrender.com` URL into the frontend's **Database & Backend Connection → Flask API** modal (or set `NEXT_PUBLIC_API_URL` in Vercel Environment Variables).

---

## Environment Variables

### Backend (`backend/config.py`)

| Variable | Default | Description |
| --- | --- | --- |
| `DATABASE_URL` | *(unset)* | Full `postgresql://...` or `mysql://...` URI (overrides `DB_*` when set) |
| `DB_HOST` | `localhost` | MySQL server host |
| `DB_USER` | `root` | MySQL user |
| `DB_PASSWORD` | *(unset)* | MySQL password |
| `DB_NAME` | `campus_maintenance` | Database name |
| `DB_PORT` | `3306` | MySQL server port |
| `CORS_ORIGINS` | `*` | Comma-separated allowed frontend origins |

### Frontend (`frontend/`)

| Variable | Default | Description |
| --- | --- | --- |
| `DATABASE_URL` / `POSTGRES_URL` | *(set by Neon)* | Used by Next.js `/api/*` routes for Neon Postgres |
| `NEXT_PUBLIC_API_URL` | *(unset)* | Optional public Flask API base URL |

---

## API Reference

Valid statuses are `open`, `in_progress`, and `resolved`.

*(Endpoints apply to both the Flask backend at `/...` and the built-in Next.js routes at `/api/...`.)*

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | API welcome message *(Flask only)* |
| `GET` | `/health` | Check PostgreSQL / MySQL connection |
| `POST` | `/requests` | Create a maintenance request |
| `GET` | `/requests` | List all maintenance requests |
| `GET` | `/requests?status=open` | Filter requests by status |
| `PATCH` | `/requests/<request_id>/status` | Update a request's status |

Create a request (`POST /requests`):

```json
{
  "location": "Library, 2nd floor",
  "description": "Broken light near the study area"
}
```

Update a request's status (`PATCH /requests/<request_id>/status`):

```json
{
  "status": "in_progress"
}
```
