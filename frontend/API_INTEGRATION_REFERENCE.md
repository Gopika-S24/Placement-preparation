# API Integration Reference

**Platform:** Placement Preparation & Progress Tracking Platform  
**Source Specification:** [Instructions,API cantracts.md](./Instructions,API%20cantracts.md)  
**Frontend HTTP Client:** Axios (`src/services/api.js`)  
**Status Notice:** Formal deliverable documents (`API_CONTRACT.md`, `DATABASE_SCHEMA.md`, `DATA_DICTIONARY.md`, `INTEGRATION_RULES.md`) have **not** yet been finalized by the backend team. All field names and payload structures not explicitly locked in `Instructions,API cantracts.md` are marked **`[PENDING BACKEND CONTRACT]`**.

---

## 1. Global Integration Standards

From `Instructions,API cantracts.md`:

- **Base URL:** Configured via environment variable `VITE_API_BASE_URL` (default `http://localhost:5000` in `.env.example`).
- **Naming Convention:** `snake_case` for all JSON request and response keys.
- **Dates & Times:** ISO 8601 format.
- **Authentication:** JWT sent via `Authorization: Bearer <token>` on all protected endpoints.
- **Resource Ownership:** Frontend **must never** send `student_id` to select or modify user data; backend extracts student identity from the JWT.
- **Standard JSON Envelopes (Illustrative in spec; exact error codes/metadata `[PENDING BACKEND CONTRACT]`):**
  - **Success:**
    ```json
    {
      "success": true,
      "message": "Operation message",
      "data": {}
    }
    ```
  - **Error:**
    ```json
    {
      "success": false,
      "message": "Validation failed",
      "errors": {
        "field_name": "Error description"
      }
    }
    ```
- **Cross-Cutting Conventions `[PENDING BACKEND CONTRACT]`:**
  - Exact pagination, sorting, and filtering query parameter names (`page`, `limit`, `sort_by`, `order`, etc.) and pagination metadata structure.
  - Exact null-handling behavior for optional fields.
  - Exact score ranges, percentage rounding rules, and readiness score calculation weights.
  - Exact HTTP status codes per failure mode (currently `src/services/api.js` handles `400`, `401`, `409`, `422`, and `5xx`).

---

## 2. Existing `src/services/api.js` Inspection

`src/services/api.js` currently provides:
- `apiClient`: Axios instance with `baseURL: API_BASE_URL`, `15000ms` timeout, JSON headers, request interceptor attaching `Authorization: Bearer <token>`, non-JSON response check (`isContractMismatch`), and `401` session expiration callback for protected routes.
- **Implemented Auth Functions:**
  - `registerUser({ username, password })` → `POST /api/auth/register`
  - `loginUser({ username, password })` → `POST /api/auth/login`
  - `fetchCurrentUser()` → `GET /api/auth/me`
  - `logoutUser()` → `POST /api/auth/logout`
- **Isolated Unfinalized Contract Adapters in `src/services/api.js`:**
  - `unwrapEnvelope(responseData)` — reads `responseData.data` and checks `responseData.success === false`.
  - `extractAuthToken(responseData)` — temporarily checks `access_token`, `token`, `jwt` until `API_CONTRACT.md` pins the exact JWT field.
  - `extractUserAndProfileStatus(responseData)` — temporarily checks `is_profile_completed`, `profile_completed`, `profile_setup_completed`, `is_profile_setup`, `has_completed_profile` and `user`/`student`/`profile` nesting until finalized; returns `null` if absent.
  - `normalizeApiError(error, context)` — maps `{ message, errors }` and network/contract errors into a uniform UI error object.

---

## 3. Endpoint Reference by Frontend Module

### Module A: Authentication (`/register`, `/login`, `AuthContext`) — *Wired in `src/services/api.js`*

| Endpoint | Method | Auth | Request Body | Response (`data`) |
|---|---|---|---|---|
| `/api/auth/register` | `POST` | Public | `{ "username": string, "password": string }` *(strictly only these two fields)* | `[PENDING BACKEND CONTRACT]` Created user summary / confirmation message |
| `/api/auth/login` | `POST` | Public | `{ "username": string, "password": string }` | `[PENDING BACKEND CONTRACT]` JWT access token field, token expiration, user object, and first-login profile completion flag |
| `/api/auth/me` | `GET` | JWT | None | `[PENDING BACKEND CONTRACT]` Authenticated student identity, username, and profile completion status |
| `/api/auth/logout` | `POST` | JWT | None / `[PENDING BACKEND CONTRACT]` | `[PENDING BACKEND CONTRACT]` Logout confirmation envelope |

---

### Module B: First-Login Profile Setup & Student Profile (`/profile-setup`, `/profile`) — *Pending Implementation*

| Endpoint | Method | Auth | Expected Data Scope | Unfinalized Contract Details |
|---|---|---|---|---|
| `/api/profile` | `GET` | JWT | Fetch student academic info, technical profile, LeetCode username, GitHub URL, resume info | `[PENDING BACKEND CONTRACT]` Exact `snake_case` field names, nesting, and completion boolean |
| `/api/profile/setup` | `POST` | JWT | Initial profile submission on first login (academic + technical + LeetCode + GitHub) | `[PENDING BACKEND CONTRACT]` Exact required vs. optional fields, validation rules, and response payload |
| `/api/profile` | `PUT` | JWT | Update student profile fields | `[PENDING BACKEND CONTRACT]` Partial vs. full update semantics, editable field list |
| `/api/profile/resume` | `POST` | JWT | Upload student resume (`multipart/form-data`) | `[PENDING BACKEND CONTRACT]` Multipart form field name, allowed MIME types/extensions, max file size, returned file URL/metadata |

---

### Module C: DSA Problem Tracker (`/dsa`) — *Pending Implementation*

| Endpoint | Method | Auth | Expected Data Scope | Unfinalized Contract Details |
|---|---|---|---|---|
| `/api/dsa` | `POST` | JWT | Create problem record (title, platform, URL, difficulty, topic, solving status, solving date, notes) | `[PENDING BACKEND CONTRACT]` Exact `snake_case` field names, allowed platform/topic/status enums (Difficulty includes `Easy`, `Medium`, `Hard`), returned record ID (`problem_id` / `id`) |
| `/api/dsa` | `GET` | JWT | List student's DSA problems | `[PENDING BACKEND CONTRACT]` Query params (pagination, filter by difficulty/topic/platform/status, sort) and list envelope |
| `/api/dsa/{id}` | `GET` | JWT | Single DSA problem details | `[PENDING BACKEND CONTRACT]` Exact record fields & `404`/`403` error schema |
| `/api/dsa/{id}` | `PUT` | JWT | Update DSA problem | `[PENDING BACKEND CONTRACT]` Mutable fields and validation rules |
| `/api/dsa/{id}` | `DELETE` | JWT | Delete DSA problem | `[PENDING BACKEND CONTRACT]` Response body structure (`200` vs `204`) |
| `/api/dsa/analytics` | `GET` | JWT | Total solved, difficulty-wise distribution, topic-wise progress | `[PENDING BACKEND CONTRACT]` Exact aggregation object & array schemas |

---

### Module D: Projects & Technical Skills (`/projects`) — *Pending Implementation*

#### Projects
| Endpoint | Method | Auth | Expected Data Scope | Unfinalized Contract Details |
|---|---|---|---|---|
| `/api/projects` | `POST` | JWT | Title, description, technologies used, GitHub URL, deployment URL, project status, start date, completion date | `[PENDING BACKEND CONTRACT]` Exact `snake_case` field names, `technologies_used` type (array vs string), status enum values, date rules |
| `/api/projects` | `GET` | JWT | List student's projects | `[PENDING BACKEND CONTRACT]` Filtering/pagination params & list envelope |
| `/api/projects/{id}` | `GET` | JWT | Single project detail | `[PENDING BACKEND CONTRACT]` Exact response schema |
| `/api/projects/{id}` | `PUT` | JWT | Update project | `[PENDING BACKEND CONTRACT]` Mutable fields & validation rules |
| `/api/projects/{id}` | `DELETE` | JWT | Delete project | `[PENDING BACKEND CONTRACT]` Response schema |

#### Technical Skills
| Endpoint | Method | Auth | Expected Data Scope | Unfinalized Contract Details |
|---|---|---|---|---|
| `/api/skills` | `POST` | JWT | Skill name, skill category, proficiency level | `[PENDING BACKEND CONTRACT]` Exact `snake_case` field names, category & proficiency enums |
| `/api/skills` | `GET` | JWT | List student's technical skills | `[PENDING BACKEND CONTRACT]` Grouping/filter params & response envelope |
| `/api/skills/{id}` | `PUT` | JWT | Update skill category or proficiency | `[PENDING BACKEND CONTRACT]` Mutable fields & validation rules |
| `/api/skills/{id}` | `DELETE` | JWT | Remove skill | `[PENDING BACKEND CONTRACT]` Response schema |

---

### Module E: Mock Interview Tracker (`/interviews`) — *Pending Implementation*

| Endpoint | Method | Auth | Expected Data Scope | Unfinalized Contract Details |
|---|---|---|---|---|
| `/api/interviews` | `POST` | JWT | Interview date, company name, interview type, technical score, problem-solving score, communication score, HR score, feedback, improvement notes | `[PENDING BACKEND CONTRACT]` Exact `snake_case` field names, interview type enums, min/max score constraints |
| `/api/interviews` | `GET` | JWT | List mock interviews | `[PENDING BACKEND CONTRACT]` Filter/sort/pagination params & response envelope |
| `/api/interviews/{id}` | `GET` | JWT | Single interview record | `[PENDING BACKEND CONTRACT]` Exact response schema |
| `/api/interviews/{id}` | `PUT` | JWT | Update interview scores or feedback | `[PENDING BACKEND CONTRACT]` Mutable fields & score constraints |
| `/api/interviews/{id}` | `DELETE` | JWT | Delete interview record | `[PENDING BACKEND CONTRACT]` Response schema |
| `/api/interviews/analytics` | `GET` | JWT | Average mock interview scores and trends | `[PENDING BACKEND CONTRACT]` Exact aggregation fields |

---

### Module F: Aptitude Performance Tracker (`/aptitude`) — *Pending Implementation*

| Endpoint | Method | Auth | Expected Data Scope | Unfinalized Contract Details |
|---|---|---|---|---|
| `/api/aptitude` | `POST` | JWT | Test date, category (`Quantitative Aptitude`, `Logical Reasoning`, `Verbal Ability`, `Data Interpretation`), total questions, correct answers, incorrect answers, score, time taken | `[PENDING BACKEND CONTRACT]` Exact `snake_case` field names, time unit (seconds vs minutes), whether accuracy is backend-computed |
| `/api/aptitude` | `GET` | JWT | List aptitude tests | `[PENDING BACKEND CONTRACT]` Category filter, date filter, pagination & response envelope |
| `/api/aptitude/{id}` | `GET` | JWT | Single aptitude test record | `[PENDING BACKEND CONTRACT]` Exact response schema |
| `/api/aptitude/{id}` | `PUT` | JWT | Update aptitude test record | `[PENDING BACKEND CONTRACT]` Validation constraints (`correct + incorrect <= total`) |
| `/api/aptitude/{id}` | `DELETE` | JWT | Delete aptitude test record | `[PENDING BACKEND CONTRACT]` Response schema |
| `/api/aptitude/analytics` | `GET` | JWT | Overall and category-wise aptitude accuracy | `[PENDING BACKEND CONTRACT]` Exact aggregation fields & rounding rules |

---

### Module G: Goal Management (`/goals`) — *Pending Implementation*

| Endpoint | Method | Auth | Expected Data Scope | Unfinalized Contract Details |
|---|---|---|---|---|
| `/api/goals` | `POST` | JWT | Goal title, description, goal type (`Daily`, `Weekly`, `Monthly`), target value, current progress, start date, deadline, status | `[PENDING BACKEND CONTRACT]` Exact `snake_case` field names, numeric vs unit types, status enum values |
| `/api/goals` | `GET` | JWT | List student goals | `[PENDING BACKEND CONTRACT]` Filter by type/status, pagination & response envelope |
| `/api/goals/{id}` | `GET` | JWT | Goal details & progress history | `[PENDING BACKEND CONTRACT]` Whether progress history array is embedded here |
| `/api/goals/{id}` | `PUT` | JWT | Update goal metadata/status | `[PENDING BACKEND CONTRACT]` Allowed status transitions & fields |
| `/api/goals/{id}` | `DELETE` | JWT | Delete goal | `[PENDING BACKEND CONTRACT]` Response schema |
| `/api/goals/{id}/progress` | `POST` | JWT | Log goal progress increment/update | `[PENDING BACKEND CONTRACT]` Request body (`progress_value` / delta vs absolute, note) and updated goal/history response |

---

### Module H: Dashboard & Analytics (`/dashboard`, `/analytics`) — *Pending Implementation*

| Endpoint | Method | Auth | Expected Data Scope | Unfinalized Contract Details |
|---|---|---|---|---|
| `/api/dashboard` | `GET` | JWT | Aggregated dashboard snapshot for authenticated student | `[PENDING BACKEND CONTRACT]` Exact summary cards, recent records, and nested object keys |
| `/api/analytics/overview` | `GET` | JWT | Overall preparation KPIs (DSA totals, aptitude accuracy, interview averages, project completion, skill distribution, goal completion %) | `[PENDING BACKEND CONTRACT]` Exact JSON metric keys and chart series structure |
| `/api/analytics/trends` | `GET` | JWT | Weekly and monthly performance trends | `[PENDING BACKEND CONTRACT]` Query params (`period=weekly|monthly`, date range) and time-series array format |
| `/api/analytics/improvements` | `GET` | JWT | Weak topics/categories and improvement focus areas | `[PENDING BACKEND CONTRACT]` Exact recommendation/weakness item structure |
| `/api/analytics/readiness` | `GET` | JWT | Placement readiness score & breakdown | `[PENDING BACKEND CONTRACT]` Score scale, component breakdown keys, and rating thresholds |
