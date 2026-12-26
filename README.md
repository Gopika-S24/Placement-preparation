# Placement Preparation & Progress Tracking Platform

Full-stack Placement Preparation & Progress Tracking Platform built with **React.js (Vite, Axios, Recharts)**, **Python Flask**, **SQLAlchemy**, **JWT (`Flask-JWT-Extended`)**, and **MySQL**.

---

## Project Structure

```text
Placement-preparation/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── analytics/        # Cross-module charts, overview & insights
│   │   │   ├── aptitude/         # Aptitude KPI strip, form, detail & analytics
│   │   │   ├── dsa/              # DSA KPI strip, form, detail & analytics
│   │   │   ├── goals/            # Goal KPI strip, progress log modal & deadlines
│   │   │   ├── interviews/       # Mock interview scorecard form, detail & analytics
│   │   │   ├── projects/         # Project portfolio overview & modals
│   │   │   ├── skills/           # Skills matrix & proficiency charts
│   │   │   └── ui/               # Shared UI modals & components
│   │   ├── context/              # AuthContext & JWT state management
│   │   ├── data/                 # Reference constants & category enums
│   │   ├── layouts/              # Authenticated WorkspaceLayout
│   │   ├── pages/                # Route pages (Auth, Profile, Dashboard, 6 Trackers, Analytics)
│   │   ├── services/             # Axios API client & module services
│   │   └── utils/                # Validation helpers
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app/
│   │   ├── config/               # Dev / Test / Prod settings
│   │   ├── models/               # SQLAlchemy models matching DATABASE.sql
│   │   ├── routes/               # Flask blueprints (/api/*)
│   │   ├── services/             # Domain logic, ownership checks & analytics
│   │   └── utils/                # Validators & standardized JSON error handlers
│   ├── migrations/
│   ├── tests/                    # Pytest test suite (48 tests)
│   ├── .env.example
│   ├── requirements.txt
│   ├── run.py
│   └── README.md
│
├── API_CONTRACT.md
├── DATABASE.sql
├── DATABASE_SCHEMA.md
├── DATA_DICTIONARY.md
├── INTEGRATION_RULES.md
└── README.md
```

---

## Integrated Modules

1. **Authentication & Student Profile:** Registration, login, JWT Bearer authentication, token revocation logout, onboarding profile setup (`POST /api/profile/setup`), profile updates (`PUT /api/profile`), and resume upload/download (`/api/profile/resume`).
2. **DSA Problem Tracker (`/api/dsa*`):** Full CRUD, search, multi-facet filtering, sorting, server-side pagination, and live DSA analytics (difficulty split, platform breakdown, topic progress, weekly/monthly solving activity).
3. **Projects & Technical Skills (`/api/projects*`, `/api/skills*`):** Engineering portfolio management with stack tags, GitHub/live links, date validation, and categorized skill proficiency tracking (`Beginner`..`Expert`).
4. **Mock Interview Tracker (`/api/interviews*`):** Company interviews with 4-rubric scoring (`0..10`), server-calculated `overall_score`, feedback/improvement notes, and live trend/company analytics.
5. **Aptitude Tracker & Weekly Aptitude Challenge (`/api/aptitude*`, `/api/weekly-challenge*`):** Practice session tracking across Quantitative, Logical, Verbal, and Data Interpretation with question total validation, server-calculated `accuracy_percentage`, improvement diagnostics, plus a shared weekly 20-question timed Weekly Aptitude Challenge (100 marks, 30 minutes, Monday APScheduler + curated fallback bank, auto-save, review explanations, and weekly score trend).
6. **Goals & Progress Tracking (`/api/goals*`):** Daily/Weekly/Monthly targets, incremental progress updates (`POST /api/goals/{id}/progress`) backed by `goal_progress_history`, deadline alerts, and automatic status updates.
7. **Dashboard & Cross-Module Analytics (`/api/dashboard`, `/api/analytics/*`):** Live Placement Readiness Score (`0..100` weighted across DSA 30%, Projects 20%, Skills 15%, Mock Interviews 15%, Aptitude 10%, Goals 10%), trends, and actionable recommendations.

---

## Running Locally (Windows PowerShell)

### 1. Backend (Flask + MySQL)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
flask --app run check-db
flask --app run ensure-tables
flask --app run generate-weekly-challenge
python run.py
```

Configure `backend/.env` from `backend/.env.example` with your local MySQL connection and secret keys before starting.

### 2. Frontend (React + Vite)

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Frontend runs at `http://localhost:5173` and connects to the Flask API configured in `frontend/.env` (`VITE_API_BASE_URL=http://127.0.0.1:5000`).

### 3. Automated Checks

```powershell
# Backend Pytest suite
cd backend
.\venv\Scripts\python.exe -m pytest -v

# Frontend lint & production build
cd frontend
npm run lint
npm run build
```
