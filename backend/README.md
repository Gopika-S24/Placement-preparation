# Placement Preparation & Progress Tracking Platform — Backend

Modular REST API backend built with **Python**, **Flask**, **SQLAlchemy**, **Flask-JWT-Extended**, and **MySQL** to power the Placement Preparation & Progress Tracking Platform.

---

## Project Overview

This backend serves a separately developed React.js frontend over JSON REST APIs. It is organized using the Flask Application Factory pattern with clear separation of configuration, extensions, models, routes, services, and utilities.

Current phase: **Phase 8 (All Backend Phases Complete) — Health, Authentication, Profile, DSA Tracker, Projects & Technical Skills, Mock Interview Tracker, Aptitude Tracker, Goals & Progress Tracking, and Dashboard & Analytics**.

---

## Technologies Used

- **Language:** Python 3.x
- **Framework:** Flask
- **Database:** MySQL 8.0+
- **ORM & Migrations:** Flask-SQLAlchemy, SQLAlchemy, Flask-Migrate, PyMySQL
- **Authentication:** Flask-JWT-Extended
- **CORS:** Flask-CORS
- **Configuration:** python-dotenv
- **Security & File Handling:** Werkzeug
- **Testing:** pytest

---

## Folder Structure

```text
backend/
├── app/
│   ├── __init__.py            # Flask application factory & CLI commands
│   ├── extensions.py          # SQLAlchemy, JWT, Migrate, CORS & DB check helper
│   ├── config/
│   │   ├── __init__.py
│   │   └── settings.py        # Development, Production & Testing configurations
│   ├── models/
│   │   ├── __init__.py
│   │   ├── student.py
│   │   ├── student_profile.py
│   │   ├── revoked_token.py
│   │   ├── dsa_problem.py
│   │   ├── mock_interview.py
│   │   ├── aptitude_test.py
│   │   ├── goal.py
│   │   ├── project.py
│   │   └── technical_skill.py # SQLAlchemy ORM models
│   ├── routes/
│   │   ├── __init__.py        # Blueprint registration
│   │   ├── health.py          # GET /api/health endpoint
│   │   ├── auth.py            # /api/auth/* endpoints
│   │   ├── profile.py         # /api/profile/* endpoints
│   │   ├── dsa.py             # /api/dsa/* endpoints
│   │   ├── interviews.py      # /api/interviews/* endpoints
│   │   ├── aptitude.py        # /api/aptitude/* endpoints
│   │   ├── goals.py           # /api/goals/* endpoints
│   │   ├── analytics.py       # /api/dashboard & /api/analytics/* endpoints
│   │   ├── projects.py        # /api/projects/* endpoints
│   │   └── skills.py          # /api/skills/* endpoints
│   ├── services/
│   │   ├── __init__.py
│   │   ├── auth_service.py
│   │   ├── profile_service.py
│   │   ├── dsa_service.py
│   │   ├── interview_service.py
│   │   ├── aptitude_service.py
│   │   ├── goal_service.py
│   │   ├── analytics_service.py
│   │   ├── project_service.py
│   │   └── skill_service.py   # Business logic layer
│   ├── utils/
│   │   ├── __init__.py
│   │   ├── validators.py      # Input & query parameter validation
│   │   └── error_handlers.py  # Standardized JSON responses & error handlers
│   └── uploads/               # Uploaded resumes storage
├── migrations/                # Flask-Migrate / Alembic migrations
├── tests/
│   ├── __init__.py
│   ├── conftest.py
│   ├── test_health.py
│   ├── test_auth_and_profile.py
│   ├── test_dsa.py
│   ├── test_interviews.py
│   ├── test_aptitude.py
│   ├── test_goals.py
│   ├── test_dashboard_and_analytics.py
│   └── test_projects_and_skills.py # Pytest suites
├── .env                       # Local environment variables (git-ignored)
├── .env.example               # Template for required environment variables
├── .gitignore
├── requirements.txt           # Pinned Python dependencies
├── run.py                     # Application entry point
└── README.md
```

---

## Prerequisites

1. **Python 3.10+** and `pip`
2. **MySQL Server 8.0+** running locally or remotely
3. **Postman** (for manual API testing)

---

## Installation Instructions

1. Navigate to the `backend` directory:
   ```powershell
   cd backend
   ```

2. Create and activate the virtual environment:
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```
   *(If PowerShell blocks `Activate.ps1` due to ExecutionPolicy, run commands directly with `.\venv\Scripts\python.exe` and `.\venv\Scripts\flask.exe`.)*

3. Install Python dependencies:
   ```powershell
   .\venv\Scripts\python.exe -m pip install -r requirements.txt
   ```

---

## Environment Setup

1. Copy `.env.example` to `.env` (if `.env` does not already exist):
   ```powershell
   Copy-Item .env.example .env
   ```

2. Update `.env` with your secrets and MySQL credentials:
   ```env
   FLASK_ENV=development
   FLASK_DEBUG=True
   HOST=127.0.0.1
   PORT=5000

   SECRET_KEY=replace-with-strong-random-secret
   JWT_SECRET_KEY=replace-with-strong-random-jwt-secret
   JWT_ACCESS_TOKEN_EXPIRES_HOURS=24

   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_NAME=placement_prep_db
   DB_USER=root
   DB_PASSWORD=your-mysql-password

   CORS_ORIGINS=http://localhost:3000,http://localhost:5173
   MAX_CONTENT_LENGTH_MB=5
   ```

> Never commit `.env` to version control. It is excluded via `.gitignore`.

---

## Database Configuration

1. Ensure MySQL Server is running.
2. Create the database and schema using the shared SQL script in the repository root (`../DATABASE.sql`):
   ```powershell
   mysql -u root -p < ..\DATABASE.sql
   ```
   This creates the `placement_prep_db` database and all normalized tables.

3. Verify the SQLAlchemy MySQL connection from `backend/`:
   ```powershell
   flask --app run check-db
   ```
   Expected output:
   ```text
   MySQL database connection successful.
   ```

---

## Commands to Run the Backend

From the `backend/` directory:

```powershell
python run.py
```

Or using the Flask CLI:

```powershell
flask --app run run --host=127.0.0.1 --port=5000
```

The server will start at `http://127.0.0.1:5000`.

---

## API Testing Instructions

### Automated Tests (`pytest`)
From `backend/`:
```powershell
pytest
```

### Testing with Postman

1. Import `backend/Placement_Prep_API.postman_collection.json` into Postman (or create a new **GET** request manually).
2. Ensure the Flask backend server is running (`.\venv\Scripts\python.exe run.py`).
3. Send a **GET** request to:
   ```text
   http://127.0.0.1:5000/api/health
   ```
3. Click **Send**.
4. **Expected Response (`200 OK`):**
   ```json
   {
     "success": true,
     "message": "Backend is running"
   }
   ```
5. To verify the MySQL connection separately, run:
   ```powershell
   flask --app run check-db
   ```
