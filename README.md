
# Cadence – Placement Preparation & Progress Tracking Platform

## 1. Project Overview

Cadence is a centralized Placement Preparation and Progress Tracking Platform designed to help students organize, monitor, and improve their preparation for campus placements.

The platform brings together coding practice, technical projects, skill development, mock interviews, aptitude tests, personal goals, and performance analytics in a single application.

It also integrates AI-powered study-plan generation to help students create structured preparation schedules based on their progress and areas requiring improvement.

## 2. Problem Statement

Students preparing for campus placements often struggle to monitor their progress across coding practice, technical projects, and mock interviews. Their preparation activities are usually scattered across different platforms or tracked manually.

As a result, students may find it difficult to:

- Maintain a centralized record of their placement preparation.
- Track coding practice and topic-wise progress.
- Monitor their technical skills and project development.
- Evaluate their mock interview and aptitude performance.
- Set achievable preparation goals and monitor their completion.
- Identify weak areas and understand where improvement is required.

**The objective is to develop a centralized platform that tracks preparation activities, monitors performance through analytics, and helps students identify areas requiring improvement.**

## 3. Proposed Solution

Cadence provides an integrated platform where students can manage and monitor their entire placement preparation journey.

The application offers dedicated modules for tracking DSA practice, managing projects and technical skills, recording mock interview scores, taking aptitude tests, and setting personal preparation goals.

A centralized analytics dashboard provides insights into student performance, preparation trends, and overall placement readiness.

Additionally, the platform incorporates an AI-powered Study Plan Generator that analyzes available preparation data and generates personalized weekly and monthly study plans. This helps students prioritize weak areas and follow a structured preparation strategy.

### Key Highlights

- Centralized placement preparation management.
- Topic-wise DSA practice tracking.
- Project and technical skill management.
- Mock interview performance tracking.
- Interactive aptitude tests and performance monitoring.
- Daily, weekly, and monthly goal management.
- Visual analytics and placement-readiness insights.
- AI-powered personalized study-plan generation.

## 4. Functional Requirements

| S.No. | Functional Requirement          | Description                                                                                                                |
| ----- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 1     | Student Profile Management      | Allows students to maintain their profiles and manage their personal placement-preparation information.                    |
| 2     | DSA Problem-Solving Tracker     | Enables students to record coding problems solved and monitor their DSA practice.                                          |
| 3     | Topic-wise Coding Progress      | Tracks coding progress across different DSA topics and helps students identify topics requiring more practice.             |
| 4     | Project Management              | Allows students to add, manage, and monitor their technical projects.                                                      |
| 5     | Technical Skill Management      | Provides an interface to maintain technical skills and track the student's skill inventory.                                |
| 6     | Mock Interview Score Tracking   | Records mock interview attempts and scores to evaluate interview performance over time.                                    |
| 7     | Aptitude Performance Tracking   | Tracks aptitude practice and performance, including attempted questions and accuracy.                                      |
| 8     | Aptitude Test Module            | Allows students to take aptitude tests within the platform and evaluate their performance.                                 |
| 9     | Personal Goal Setting           | Enables students to set daily, weekly, and monthly placement preparation goals.                                            |
| 10    | Goal Progress Tracking          | Monitors goal completion and helps students understand their progress towards individual targets.                          |
| 11    | Progress Analytics              | Consolidates information from different preparation modules to provide performance insights and trends.                    |
| 12    | Visual Dashboard                | Displays important preparation statistics and progress information through an interactive dashboard.                       |
| 13    | Placement Readiness Analysis    | Provides an overall placement-readiness score based on the preparation information available in the platform.              |
| 14    | AI-powered Study Plan Generator | Uses Google Gemini API to generate personalized study plans based on the student's preparation data and improvement areas. |
| 15    | Weekly Study Plan               | Generates a structured 7-day preparation schedule with recommended activities.                                             |
| 16    | Monthly Study Plan              | Generates a 30-day preparation roadmap divided into manageable phases.                                                     |
| 17    | Study Plan Progress Tracking    | Allows students to monitor study-plan activities and track their completion.                                               |

## 5. Technology Stack

The technologies used in developing Cadence are categorized below.

### Frontend Technologies

| Technology | Purpose |
|---|---|
| React.js | Used to build the interactive and component-based user interface. |
| HTML5 | Provides the structure and content of web pages. |
| CSS3 | Handles styling, layouts, and responsive design. |
| JavaScript | Implements client-side functionality and user interactions. |
| Axios | Facilitates communication between the frontend and backend APIs. |
| React Router | Manages navigation and routing between application pages. |
| Chart.js | Creates visual charts for displaying preparation progress and performance analytics. |
| react-chartjs-2 | Provides React components for integrating Chart.js visualizations. |

### Backend Technologies

| Technology | Purpose |
|---|---|
| Python | Serves as the primary backend programming language. |
| Flask | Provides the framework for developing RESTful APIs and handling backend requests. |
| Flask-CORS | Enables cross-origin communication between the frontend and backend. |
| Flask-JWT-Extended | Implements JWT-based authentication and authorization. |
| Flask-SQLAlchemy | Provides ORM functionality for interacting with the database. |
| Flask-Migrate | Manages database schema changes and migrations. |
| Werkzeug | Provides password hashing and security utilities. |

### Database Technologies

| Technology | Purpose |
|---|---|
| MySQL | Relational database used to store student profiles, DSA progress, projects, skills, mock interview records, aptitude performance, goals, and study plans. |
| PyMySQL | Provides connectivity between the Python backend and MySQL database. |

### External Services and APIs

| Service | Purpose |
|---|---|
| Google Gemini API | Provides AI-powered personalized study-plan generation based on student preparation data and improvement areas. |

### Testing Tools

| Tool | Purpose |
|---|---|
| Postman | Used to test REST API endpoints and verify backend responses. |
| Pytest | Used to write and execute automated tests for backend functionality. |

### Development Tools

| Tool | Purpose |
|---|---|
| Visual Studio Code | Used as the primary code editor and development environment. |
| Google Antigravity | Used for AI-assisted application development. |
| Git | Used for source-code version control and tracking project changes. |
| GitHub | Used to host the project repository and support collaboration. |

### Deployment Technologies

| Technology | Purpose |
|---|---|
| Vercel | Used to host and deploy the frontend application and, where supported by the deployment configuration, backend services. |
| Cloud MySQL | Provides remote database hosting for storing and accessing application data. |

### Configuration and Environment Management

| Technology | Purpose |
|---|---|
| Python dotenv | Manages environment variables and sensitive configuration details such as database credentials and API keys. |

## 6. System Architecture

Cadence follows a **client-server architecture** consisting of three major layers:

1. **Frontend Layer**
2. **Backend Layer**
3. **Database Layer**

The application also integrates an external AI service for study-plan generation.

### Architecture Diagram
<img width="1536" height="1024" alt="image" src="https://github.com/user-attachments/assets/703fd084-8532-4007-a27c-aeaaf786d6be" />

### Working of the System

1. Students interact with the application through the frontend interface.
2. The frontend communicates with the Flask backend through HTTP API requests.
3. The backend processes requests and performs the required application operations.
4. MySQL stores and retrieves student profiles, preparation activities, goals, and performance records.
5. When a student requests an AI-generated study plan, the backend communicates with the Google Gemini API.
6. The generated study plan is processed by the backend and presented to the student through the frontend.
7. The analytics dashboard retrieves relevant preparation information and displays progress statistics and performance insights.

## 7. Key Benefits

- **Centralized Preparation:** Brings all placement-related preparation activities into one platform.
- **Progress Monitoring:** Helps students track their coding, projects, technical skills, interviews, and aptitude performance.
- **Goal-Oriented Learning:** Encourages consistency through daily, weekly, and monthly goals.
- **Performance Analysis:** Provides visual insights into preparation progress and areas requiring improvement.
- **AI-powered Guidance:** Generates personalized study plans to help students prepare more effectively.
- **Aptitude Practice:** Enables students to take aptitude tests and evaluate their performance.
- **Better Time Management:** Helps students organize their preparation through structured schedules and progress tracking.

## 8. Future Enhancements

The following features can be considered for future development:

1. **Advanced AI Recommendations:** Provide more detailed recommendations based on student performance and preparation history.
2. **Placement Resource Integration:** Integrate curated coding resources, tutorials, and learning materials.
3. **Notification and Reminder System:** Send reminders for pending goals, scheduled activities, and upcoming milestones.
4. **Resume Builder:** Allow students to create, maintain, and improve their placement resumes.
5. **Company-Specific Preparation:** Provide preparation roadmaps based on the requirements and assessment patterns of different companies.
6. **Advanced Analytics:** Introduce more detailed performance reports, historical comparisons, and topic-level visualizations.
7. **Progress Report Export:** Allow students to download their preparation statistics and progress reports.
8. **Enhanced AI Assistance:** Extend AI capabilities to include adaptive learning recommendations, topic explanations, and more personalized preparation guidance.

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
## Conclusion

Cadence aims to make campus placement preparation more organized, structured, and measurable.

By integrating DSA tracking, project management, technical skill monitoring, mock interview evaluation, aptitude tests, personal goals, and performance analytics into a single platform, Cadence provides students with a centralized environment to manage their preparation.

The addition of AI-powered study-plan generation further helps students identify improvement areas and follow a structured learning roadmap.

Ultimately, Cadence helps students take control of their placement preparation journey through consistent tracking, meaningful insights, and personalized guidance.
