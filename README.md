# Campus Maintenance Tracker

A Flask REST API for creating, listing, filtering, and updating campus maintenance requests. Requests are stored in MySQL.

## Requirements

- Python 3.9+
- MySQL

## Setup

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

3. Configure the database connection using environment variables:

   | Variable | Default | Description |
   | --- | --- | --- |
   | `DB_HOST` | `localhost` | MySQL server host |
   | `DB_USER` | `root` | MySQL user |
   | `DB_PASSWORD` | (unset) | MySQL password |
   | `DB_NAME` | `campus_maintenance` | Database name |

4. Start the API from the `backend` directory:

   ```bash
   python app.py
   ```

   The API is available at `http://127.0.0.1:5000`.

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