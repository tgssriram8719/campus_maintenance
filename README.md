# Campus Maintenance Tracker

A full-stack campus facilities operations app with a **Next.js (App Router, TypeScript, Tailwind CSS)** frontend and a **Flask + MySQL** REST API backend for creating, listing, filtering, and updating maintenance requests.

## Project Structure

- `backend/` — Flask REST API, MySQL connector, request validators, and `schema.sql`
- `frontend/` — Next.js App Router dashboard with list & Kanban board views, live KPI metrics, and dual-mode backend connectivity (Live Flask API + Interactive Demo Mode)

## Requirements

- **Backend:** Python 3.9+, MySQL
- **Frontend:** Node.js 20+, npm

## Backend Setup

1. Create and activate a virtual environment, then install dependencies:

   ```bash
   python -m venv .venv
   # Windows PowerShell:
   .venv\Scripts\Activate.ps1
   # macOS/Linux:
   source .venv/bin/activate
   pip install -r requirements.txt
   ```

2. From the project root, create the database and table:

   ```powershell
   # Windows PowerShell
   Get-Content .\backend\schema.sql | mysql -u root -p
   ```

   ```bash
   # macOS/Linux
   mysql -u root -p < backend/schema.sql
   ```

3. Configure the database and CORS connection using environment variables:

   | Variable | Default | Description |
   | --- | --- | --- |
   | `DB_HOST` | `localhost` | MySQL server host |
   | `DB_USER` | `root` | MySQL user |
   | `DB_PASSWORD` | (unset) | MySQL password |
   | `DB_NAME` | `campus_maintenance` | Database name |
   | `DB_PORT` | `3306` | MySQL server port |
   | `CORS_ORIGINS` | `*` | Comma-separated allowed frontend origins |

4. Start the API from the `backend` directory:

   ```bash
   cd backend
   python app.py
   ```

   The API is available at `http://127.0.0.1:5000`.

## Frontend Setup (Local Development)

1. Install dependencies and start the Next.js dev server:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

2. Open `http://localhost:3000`.
   - When the local Flask API is running on `http://127.0.0.1:5000`, the frontend connects automatically to MySQL via `/health` and `/requests`.
   - If the Flask server is offline, you can switch to **Interactive Demo Mode** in the top-right **Backend Connection** settings modal.

## Deploy Frontend on Vercel

1. Push this repository to GitHub.
2. In the [Vercel Dashboard](https://vercel.com/new), click **Add New Project** and import your GitHub repository.
3. Under **Build & Development Settings**, set **Root Directory** to `frontend` (Vercel will detect Next.js automatically via `frontend/vercel.json`).
4. *(Optional)* To connect your Vercel site to a publicly hosted Flask + MySQL backend, add an Environment Variable in Vercel:
   - **Name:** `NEXT_PUBLIC_API_URL`
   - **Value:** `https://your-hosted-flask-api.example.com`
   - Without `NEXT_PUBLIC_API_URL`, the deployed Vercel app automatically launches in **Interactive Demo Mode** (stored in browser `localStorage`) and allows connecting a live API URL anytime via the UI.
5. Click **Deploy**.

## API

Valid statuses are `open`, `in_progress`, and `resolved`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | API welcome message |
| `GET` | `/health` | Check the MySQL connection |
| `POST` | `/requests` | Create a maintenance request |
| `GET` | `/requests` | List all maintenance requests |
| `GET` | `/requests?status=open` | Filter requests by status |
| `PATCH` | `/requests/<request_id>/status` | Update a request's status |

Create a request with:

```json
{
  "location": "Library, 2nd floor",
  "description": "Broken light near the study area"
}
```

Update a request's status with:

```json
{
  "status": "in_progress"
}
```