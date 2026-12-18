# Frontend–Backend Integration Rules

This document defines the shared engineering contract between the **React.js (Axios)** frontend and the **Python Flask + MySQL** backend.

---

## 1. Naming Conventions

- **Database:** `snake_case` for all tables, columns, and constraints (`student_id`, `solving_status`, `technical_score`).
- **REST JSON Payloads & Query Params:** `snake_case` everywhere (`full_name`, `is_profile_completed`, `per_page`, `sort_by`).
- **URL Paths:** lowercase plural nouns with hyphens only if multi-word (`/api/auth/register`, `/api/dsa/analytics`, `/api/analytics/readiness`).

---

## 2. Authentication & First-Login Workflow

1. **Registration (`POST /api/auth/register`):**
   - Requires only `username` and `password`.
   - Returns `201 Created` with student identity (`student_id`, `username`, `is_profile_completed: false`) and a JWT `access_token` (or the student logs in via `POST /api/auth/login`).
2. **Login (`POST /api/auth/login`):**
   - Validates `username` + `password`.
   - Returns `access_token`, `token_type: "Bearer"`, `expires_in` (seconds, default `86400` / 24 hours), and `user` object including `is_profile_completed`.
3. **First-Login Profile Setup Gate:**
   - When `user.is_profile_completed === false`, the React frontend routes the user to the **Profile Setup** page and calls `POST /api/profile/setup`.
   - Once `POST /api/profile/setup` succeeds, the backend sets `students.is_profile_completed = true`.
4. **Authorization Header:**
   - All protected endpoints require:
     `Authorization: Bearer <access_token>`
5. **Logout (`POST /api/auth/logout`):**
   - Backend records the JWT's `jti` in `revoked_tokens`. Frontend deletes the stored token from memory/storage.
6. **Unauthorized / Expired / Revoked Token Responses:**
   - Missing/malformed token: `401 Unauthorized`
   - Expired or revoked token: `401 Unauthorized`

---

## 3. Data Ownership & Security Rules

- **Never send `student_id` to select or mutate data:** The frontend must never send `student_id` in request bodies, query parameters, or path parameters to claim ownership.
- **JWT Identity is Authoritative:** The backend extracts `student_id` exclusively from `get_jwt_identity()` and filters every query/mutation by `student_id`.
- **Cross-Tenant Access:** Attempting to access or modify another student's resource (`GET/PUT/DELETE /api/.../{id}`) returns `403 Forbidden` or `404 Not Found` (specifically `404` when ID does not exist, `403` when owned by a different student).
- **Sensitive Fields:** `password_hash`, `SECRET_KEY`, `JWT_SECRET_KEY`, and raw internal filesystem paths must never be returned in API responses.

---

## 4. Standard JSON Response Envelopes

### Success Response
```json
{
  "success": true,
  "message": "Human-readable status message",
  "data": {}
}
```

### Paginated List Response
```json
{
  "success": true,
  "message": "Records retrieved successfully",
  "data": [],
  "meta": {
    "page": 1,
    "per_page": 10,
    "total_items": 42,
    "total_pages": 5,
    "has_next": true,
    "has_prev": false
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "field_name": "Reason for failure"
  }
}
```
When an error is not field-specific (e.g., `401`, `404`, `500`), `errors` may be omitted or `{}`.

---

## 5. Date, Time, Null, and Enum Standards

- **Dates:** ISO 8601 `YYYY-MM-DD` (e.g., `2026-12-18`).
- **Timestamps:** ISO 8601 UTC `YYYY-MM-DDTHH:MM:SSZ` (e.g., `2026-12-18T05:30:00Z`).
- **Null Handling:**
  - Optional unset scalar fields are returned as `null` (not `""` or omitted).
  - Empty arrays are returned as `[]`.
  - Frontend must trim strings; empty optional strings should be sent as `null` or normalized to `null` by the backend.
- **Enums:** Case-sensitive exact string matching as defined in `DATA_DICTIONARY.md` and `API_CONTRACT.md`.

---

## 6. Pagination, Filtering & Sorting Conventions

- **Query Parameters:**
  - `page`: integer `>= 1` (default `1`)
  - `per_page`: integer `1..100` (default `10`)
  - `sort_by`: allowed module column name (defaults to primary date or `created_at`)
  - `sort_order`: `asc` or `desc` (default `desc`)
- **Filtering:** Passed as query params matching field names (e.g., `?difficulty=Medium&topic=Graphs&solving_status=Solved`).

---

## 7. Score Ranges & Analytics Formulas

1. **Mock Interview Scores:** Each of `technical_score`, `problem_solving_score`, `communication_score`, `hr_score` is `0.00` to `10.00`.
   - `overall_score = round((technical_score + problem_solving_score + communication_score + hr_score) / 4, 2)`
2. **Aptitude Accuracy:**
   - `accuracy_percentage = round((correct_answers / attempted_questions) * 100, 2)` (where `attempted_questions = correct_answers + incorrect_answers`, returning `0.0` when `0` attempted)
   - Aggregate accuracy across tests: `round((SUM(correct_answers) / SUM(attempted_questions)) * 100, 2)`
3. **Goal Completion Percentage:**
   - Per goal: `min(round((current_progress / target_value) * 100, 2), 100.0)`
4. **Placement Readiness Score (`0.00` to `100.00`):**
   Computed dynamically from actual records across 6 configurable weighted pillars (`ANALYTICS_WEIGHT_*`):
   - **DSA Performance (30%):** Weighted solved problems (Easy=1, Medium=2, Hard=3; default target 150 points).
   - **Projects (20%):** Completed projects + portfolio/deployment URL completeness.
   - **Technical Skills (15%):** Proficiency-weighted skill inventory + distinct category breadth.
   - **Mock Interviews (15%):** Average overall interview score (`0..10`) scaled with sample-size confidence factor.
   - **Aptitude Performance (10%):** Overall aptitude accuracy percentage scaled with sample-size confidence factor.
   - **Goal Completion (10%):** Average completion % + completed goals ratio scaled with sample-size confidence factor.

---

## 8. File Upload Constraints (Resume)

- **Endpoint:** `POST /api/profile/resume`
- **Content-Type:** `multipart/form-data`
- **Form Field Name:** `resume`
- **Allowed Extensions:** `.pdf`, `.doc`, `.docx`
- **Max File Size:** `5 MB` (`5 * 1024 * 1024` bytes)
- **Server Behavior:** Validate extension & MIME/file header, sanitize filename with `werkzeug.utils.secure_filename`, prefix with `student_<id>_<uuid>`, store in `backend/app/uploads/resumes/`, and persist metadata in `student_profiles`.

---

## 9. CORS & Environment Configuration

- Backend configures `Flask-CORS` using `CORS_ORIGINS` (e.g., `http://localhost:3000` for Create React App or `http://localhost:5173` for Vite) with `Authorization` and `Content-Type` headers allowed.
- Frontend Axios client sets `baseURL` from its environment variable (e.g., `http://localhost:5000`) and attaches `Authorization: Bearer <token>` via request interceptor.
