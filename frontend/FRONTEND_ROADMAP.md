# Frontend Development Roadmap

**Project:** Cadence — Placement Preparation & Progress Tracking Platform  
**Frontend Stack:** React.js (v19), Vite (v8), React Router (v7), Tailwind CSS (v4), Axios, Recharts, Lucide React  
**Source of Truth:** [Instructions,API cantracts.md](./Instructions,API%20cantracts.md) and [src/services/api.js](./src/services/api.js)

---

## 1. Current Frontend Baseline (Preserved)

The following files are already implemented and must remain intact without redesign or regression:

- **Public Homepage (`/`):** `src/pages/HomePage.jsx` with `Navbar.jsx`, `HeroSection.jsx`, `ProblemSection.jsx`, `FeaturesSection.jsx`, `HowItWorksSection.jsx`, `AnalyticsShowcase.jsx`, `FinalCtaSection.jsx`, `Footer.jsx`, and `src/data/homepageData.js`.
- **Authentication Pages (`/register`, `/login`):** `src/pages/RegistrationPage.jsx`, `src/pages/LoginPage.jsx`, `src/components/AuthLayout.jsx`.
- **Auth State & Route Guards:** `src/context/AuthContext.jsx`, `src/context/useAuth.js`, `src/components/ProtectedRoute.jsx`.
- **Centralized Axios Client & Auth Adapters:** `src/services/api.js`, `.env.example`.
- **Protected Handoff Placeholders:** `src/pages/ProfileSetupPage.jsx` (`/profile-setup`), `src/pages/DashboardPage.jsx` (`/dashboard`).

---

## 2. Required Frontend Pages & Modules

Derived strictly from `Instructions,API cantracts.md`:

| Route | Page / Module | Auth & Access | Current Status |
|---|---|---|---|
| `/` | Public Homepage (`HomePage`) | Public | Complete |
| `/register` | Student Registration (`RegistrationPage`) | Public (redirects if signed in) | Complete (wired to `POST /api/auth/register`) |
| `/login` | Student Login (`LoginPage`) | Public (redirects if signed in) | Complete (wired to `POST /api/auth/login`) |
| `/profile-setup` | First-Login Profile Setup (`ProfileSetupPage`) | Protected (JWT required) | Placeholder handoff — **Next to implement** |
| `/profile` | Student Profile & Resume Management | Protected (JWT + completed profile) | Planned |
| `/dashboard` | Student Dashboard (`DashboardPage`) | Protected (JWT + completed profile) | Placeholder handoff |
| `/dsa` | DSA Problem Tracker & Topic Analytics | Protected (JWT + completed profile) | Planned |
| `/projects` | Projects & Technical Skills Manager | Protected (JWT + completed profile) | Planned |
| `/interviews` | Mock Interview Tracker & Score Analytics | Protected (JWT + completed profile) | Planned |
| `/aptitude` | Aptitude Performance Tracker & Analytics | Protected (JWT + completed profile) | Planned |
| `/goals` | Goal Management & Progress History | Protected (JWT + completed profile) | Planned |
| `/analytics` | Deep Analytics, Trends, Improvements & Readiness | Protected (JWT + completed profile) | Planned |

---

## 3. Prioritized Implementation Roadmap

### Phase 0 — Completed Foundation
- Public landing page, registration (`username` + `password` only), login, JWT storage, `GET /api/auth/me` session hydration, `POST /api/auth/logout`, and `ProtectedRoute`.

### Phase 1 — Onboarding & Identity Completion (Priority 1 — Next)
1. **First-Login Profile Setup (`/profile-setup`)**
   - Build the academic & technical profile setup form and optional/required resume upload flow matching the finalized contract.
   - Refresh `AuthContext` (`refreshUser()`) upon completion so `profileCompleted` flips to `true` and transitions cleanly to `/dashboard`.
2. **Profile Management Page (`/profile`)**
   - View and edit student academic/technical profile (`GET /api/profile`, `PUT /api/profile`) and upload/replace resume (`POST /api/profile/resume`).

### Phase 2 — Core Authenticated Workspace Shell & Dashboard Overview (Priority 2)
3. **Authenticated Workspace Layout (`WorkspaceLayout`)**
   - Shared sidebar + top bar shell mirroring the dark navy/blue/teal design language already established in `HeroSection.jsx` and `AuthLayout.jsx`.
4. **Student Dashboard (`/dashboard`)**
   - Overview summary powered by `GET /api/dashboard` and `GET /api/analytics/readiness` (readiness score, DSA totals, aptitude accuracy, mock interview averages, active goals, recent activity).

### Phase 3 — Core Preparation Tracking Modules (Priority 3)
5. **DSA Problem Tracker (`/dsa`)**
   - Problem CRUD (`POST/GET/PUT/DELETE /api/dsa`), difficulty/topic/platform filters, pagination/sorting, and topic/difficulty charts (`GET /api/dsa/analytics`).
6. **Projects & Technical Skills (`/projects`)**
   - Project portfolio CRUD (`/api/projects`) and technical skills matrix CRUD (`/api/skills`) in a unified tabbed or split workspace view.
7. **Goal Management (`/goals`)**
   - Daily/Weekly/Monthly goal CRUD (`/api/goals`) and incremental progress logging (`POST /api/goals/{id}/progress`).

### Phase 4 — Evaluation & Longitudinal Analytics (Priority 4)
8. **Mock Interview Tracker (`/interviews`)**
   - Round logging, multi-dimension scores (technical, problem-solving, communication, HR), feedback notes, and score analytics (`GET /api/interviews/analytics`).
9. **Aptitude Performance Tracker (`/aptitude`)**
   - Category-wise test logs (`Quantitative Aptitude`, `Logical Reasoning`, `Verbal Ability`, `Data Interpretation`), accuracy display, and category analytics (`GET /api/aptitude/analytics`).
10. **Analytics & Readiness Deep Dive (`/analytics`)**
    - Combined views for `GET /api/analytics/overview`, `GET /api/analytics/trends`, `GET /api/analytics/improvements`, and `GET /api/analytics/readiness` using Recharts.

---

## 4. Reusable Components, Layouts & Routing Architecture

### Existing Shared Pieces to Keep
- `src/components/Navbar.jsx` (`BrandMark` reused across auth and workspace headers)
- `src/components/AuthLayout.jsx` (`AuthLayout`, `PasswordField`)
- `src/components/ProtectedRoute.jsx` (session verification loader, `/login` redirect, `requireProfileComplete` guard)
- `src/context/AuthContext.jsx` & `src/context/useAuth.js`

### New Shared Layouts & Components to Introduce Incrementally
- **`src/layouts/WorkspaceLayout.jsx`**: Persistent sidebar navigation (`/dashboard`, `/dsa`, `/projects`, `/interviews`, `/aptitude`, `/goals`, `/analytics`, `/profile`), mobile drawer, authenticated username badge, and `Sign Out` button (`POST /api/auth/logout`).
- **`src/components/ui/FormControls.jsx`**: Accessible `TextField`, `SelectField`, `TextareaField`, `DateField`, and `FileDropField` (for resume PDF/DOCX uploads) adhering to `#070A10` inputs, `border-white/[0.12]`, and inline `role="alert"` error states.
- **`src/components/ui/StatusBanner.jsx`**: Standardized error, warning, and success alert banners wired to `normalizeApiError`.
- **`src/components/ui/StatCard.jsx`**: Metric card with `JetBrains Mono` labels and `.tabular-nums` alignment.
- **`src/components/ui/DataState.jsx`**: Reusable loading skeleton, empty state, and retryable API error state.
- **`src/components/ui/PaginationBar.jsx` & `src/components/ui/ConfirmDialog.jsx`**: Shared pagination controls and delete confirmation modal.

### Routing Requirements (`src/App.jsx`)
- Public routes: `/`, `/register`, `/login`.
- Authenticated onboarding route: `/profile-setup` wrapped in `<ProtectedRoute>` (if `profileCompleted === true`, optionally redirect to `/dashboard`).
- Authenticated workspace routes: `/dashboard`, `/profile`, `/dsa`, `/projects`, `/interviews`, `/aptitude`, `/goals`, `/analytics` wrapped in `<ProtectedRoute requireProfileComplete>` inside `WorkspaceLayout`.
- Fallback route: `*` redirects to `/` (or `/dashboard` when authenticated) without breaking deep-link behavior.

---

## 5. Strategy for Smooth Backend Integration Without Major Rewrites

1. **Preserve `src/services/api.js` Core:**
   - Keep `apiClient`, JWT request interceptor, `401` unauthorized callback, `unwrapEnvelope`, and `normalizeApiError` centralized in `src/services/api.js`.
   - Export `unwrapEnvelope` and `normalizeFieldErrors` when adding domain service modules (`src/services/profileService.js`, `dsaService.js`, `projectsService.js`, `skillsService.js`, `interviewsService.js`, `aptitudeService.js`, `goalsService.js`, `analyticsService.js`) so every module uses the same error/auth pipeline.
2. **Isolate Contract Adapters:**
   - Because `API_CONTRACT.md` is not yet finalized by the backend team, all uncertain response keys (such as JWT field name and profile completion boolean) stay isolated inside small mapper/adapter functions per service module rather than scattered across JSX components.
   - Components consume normalized JavaScript view models from service functions (e.g., `snake_case` API payloads mapped cleanly at the service boundary if needed, while sending exact `snake_case` payloads outbound).
3. **Strict Ownership & Data Standards:**
   - Never send `student_id` in any request body or query param; the Flask backend resolves identity from the JWT.
   - Format all dates in ISO 8601 (`YYYY-MM-DD` / ISO timestamps) and keep `VITE_API_BASE_URL` environment-driven.
   - Use `FormData` (overriding `Content-Type` to `multipart/form-data` only for that call) exclusively on `POST /api/profile/resume`.

---

## 6. Proposed Next Frontend Page to Implement

**Proposed Next Page:** **`ProfileSetupPage` (`/profile-setup`)** (`src/pages/ProfileSetupPage.jsx` + `src/services/profileService.js`)

**Why this should be next:**
- Registration (`/register`) and Login (`/login`) already redirect incomplete first-time users directly to `/profile-setup`.
- Implementing `/profile-setup` completes the end-to-end authentication and onboarding funnel before building the main `WorkspaceLayout` and `/dashboard`.
- **Prerequisite before coding:** Confirm finalized `snake_case` request/response field names and resume upload constraints for `POST /api/profile/setup` and `POST /api/profile/resume` (or approve isolating them behind an adapter in `profileService.js` pending backend confirmation).
