# REST API Contract

**Base URL:** `http://localhost:5000`  
**Content-Type:** `application/json` (except `multipart/form-data` for resume upload)  
**Field Naming:** `snake_case`  
**Date Format:** `YYYY-MM-DD` | **Timestamp Format:** `YYYY-MM-DDTHH:MM:SSZ`

---

## Global Headers & Auth Errors

### Protected Endpoint Headers
```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

### Standard Auth Errors (All Protected Endpoints)
- **401 Unauthorized** (Missing/invalid/expired/revoked JWT):
```json
{
  "success": false,
  "message": "Authentication required or token is invalid/expired"
}
```
- **403 Forbidden** (Resource owned by another student):
```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```
- **404 Not Found**:
```json
{
  "success": false,
  "message": "Resource not found"
}
```
- **422 Unprocessable Entity / 400 Bad Request** (Validation failure):
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "field_name": "Validation error detail"
  }
}
```

---

## 0. Health Check

### `GET /api/health`
- **Auth:** Public (None)
- **Headers:** None required
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Backend is running"
}
```
- **Error Response (`500 Internal Server Error`):**
```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## 1. Authentication Module

### 1.1 `POST /api/auth/register`
- **Auth:** Public
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  - `username` (`string`, **required**): 3–50 chars, pattern `^[a-zA-Z0-9_.-]+$`, unique.
  - `password` (`string`, **required**): 8–128 chars, at least 1 letter and 1 digit.
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Student registered successfully",
  "data": {
    "access_token": "<jwt_token>",
    "token_type": "Bearer",
    "expires_in": 86400,
    "user": {
      "student_id": 1,
      "username": "rahul_dev",
      "is_profile_completed": false,
      "created_at": "2026-12-18T05:30:00Z"
    }
  }
}
```
- **Errors:** `400` (missing/invalid fields), `409 Conflict` (`username` already exists).

### 1.2 `POST /api/auth/login`
- **Auth:** Public
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  - `username` (`string`, **required**)
  - `password` (`string`, **required**)
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "access_token": "<jwt_token>",
    "token_type": "Bearer",
    "expires_in": 86400,
    "user": {
      "student_id": 1,
      "username": "rahul_dev",
      "is_profile_completed": false,
      "last_login_at": "2026-12-18T05:35:00Z"
    }
  }
}
```
- **Errors:** `400` (missing fields), `401 Unauthorized` (invalid credentials), `403 Forbidden` (inactive account).

### 1.3 `GET /api/auth/me`
- **Auth:** JWT Required
- **Headers:** `Authorization: Bearer <access_token>`
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Authenticated user retrieved",
  "data": {
    "student_id": 1,
    "username": "rahul_dev",
    "is_profile_completed": true,
    "is_active": true,
    "last_login_at": "2026-12-18T05:35:00Z",
    "created_at": "2026-12-18T05:30:00Z"
  }
}
```
- **Errors:** `401 Unauthorized`.

### 1.4 `POST /api/auth/logout`
- **Auth:** JWT Required
- **Headers:** `Authorization: Bearer <access_token>`
- **Request Body:** None
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```
- **Errors:** `401 Unauthorized`.

---

## 2. Student Profile Module

### 2.1 `GET /api/profile`
- **Auth:** JWT Required
- **Headers:** `Authorization: Bearer <access_token>`
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "profile_id": 1,
    "student_id": 1,
    "username": "rahul_dev",
    "is_profile_completed": true,
    "full_name": "Rahul Sharma",
    "email": "rahul@example.com",
    "phone": "+91-9876543210",
    "college_name": "ABC Institute of Technology",
    "degree": "B.Tech",
    "branch": "CSE",
    "graduation_year": 2027,
    "cgpa": 8.65,
    "target_role": "Software Development Engineer",
    "preferred_language": "Python",
    "bio": "Backend & DSA enthusiast",
    "leetcode_username": "rahul_lc",
    "github_url": "https://github.com/rahul",
    "linkedin_url": "https://linkedin.com/in/rahul",
    "portfolio_url": null,
    "resume_filename": "rahul_resume.pdf",
    "resume_mime_type": "application/pdf",
    "resume_size_bytes": 245120,
    "resume_uploaded_at": "2026-12-18T06:00:00Z",
    "created_at": "2026-12-18T05:40:00Z",
    "updated_at": "2026-12-18T06:00:00Z"
  }
}
```
- **Errors:** `401 Unauthorized`, `404 Not Found` (profile setup not yet completed).

### 2.2 `POST /api/profile/setup`
First-login profile setup. Marks `students.is_profile_completed = true`.
- **Auth:** JWT Required
- **Headers:** `Authorization: Bearer <access_token>`, `Content-Type: application/json`
- **Request Body:**
  - `full_name` (`string`, **required**, 2–120 chars)
  - `email` (`string`, **required**, valid email, unique)
  - `college_name` (`string`, **required**, 2–180 chars)
  - `degree` (`string`, **required**, 2–100 chars)
  - `branch` (`string`, **required**, 2–100 chars)
  - `graduation_year` (`integer`, **required**, `2000..2100`)
  - `phone` (`string`, optional, 7–20 chars)
  - `cgpa` (`number`, optional, `0.00..10.00`)
  - `target_role` (`string`, optional, max 120 chars)
  - `preferred_language` (`string`, optional, max 50 chars)
  - `bio` (`string`, optional, max 2000 chars)
  - `leetcode_username` (`string`, optional, max 80 chars)
  - `github_url` (`string`, optional, valid `http/https` URL)
  - `linkedin_url` (`string`, optional, valid `http/https` URL)
  - `portfolio_url` (`string`, optional, valid `http/https` URL)
- **Success Response (`201 Created`):** Same `data` shape as `GET /api/profile` with `is_profile_completed: true`.
- **Errors:** `400` (validation error), `401`, `409 Conflict` (profile already completed or email already in use).

### 2.3 `PUT /api/profile`
Updates existing profile fields.
- **Auth:** JWT Required
- **Headers:** `Authorization: Bearer <access_token>`, `Content-Type: application/json`
- **Request Body:** Any subset of the `POST /api/profile/setup` fields (non-null required fields cannot be cleared to empty).
- **Success Response (`200 OK`):** Updated profile object (`data`).
- **Errors:** `400`, `401`, `404` (profile not set up yet), `409` (duplicate email).

### 2.4 `POST /api/profile/resume`
Uploads or replaces the student's resume file.
- **Auth:** JWT Required
- **Headers:** `Authorization: Bearer <access_token>`, `Content-Type: multipart/form-data`
- **Form Data:**
  - `resume` (`file`, **required**): `.pdf`, `.doc`, or `.docx`, max size `5 MB` (`5242880` bytes).
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Resume uploaded successfully",
  "data": {
    "resume_filename": "rahul_resume.pdf",
    "resume_mime_type": "application/pdf",
    "resume_size_bytes": 245120,
    "resume_uploaded_at": "2026-12-18T06:00:00Z"
  }
}
```
- **Errors:** `400` (missing file / invalid file type), `401`, `404` (profile must exist first), `413 Payload Too Large` (exceeds 5 MB).

### 2.5 `GET /api/profile/resume` *(Suggested Additional Endpoint)*
- **Purpose:** Allows the React frontend to securely download/preview the authenticated student's stored resume file.
- **Auth:** JWT Required
- **Success Response (`200 OK`):** Binary file stream with appropriate `Content-Type` and `Content-Disposition`.
- **Errors:** `401`, `404` (no resume uploaded).

---

## 3. DSA Problem Tracker Module

### 3.1 `POST /api/dsa`
- **Auth:** JWT Required
- **Headers:** `Authorization: Bearer <access_token>`, `Content-Type: application/json`
- **Request Body:**
  - `title` (`string`, **required**, 2–200 chars)
  - `platform` (`string enum`, **required**): `LeetCode` | `GeeksforGeeks` | `HackerRank` | `Codeforces` | `CodeChef` | `InterviewBit` | `Other`
  - `problem_url` (`string`, optional, valid URL)
  - `difficulty` (`string enum`, **required**): `Easy` | `Medium` | `Hard`
  - `topic` (`string enum`, **required**): `Arrays` | `Strings` | `Linked List` | `Linked Lists` | `Stacks` | `Queues` | `Stacks & Queues` | `Trees` | `Binary Search Trees` | `Graphs` | `Dynamic Programming` | `Backtracking` | `Recursion & Backtracking` | `Greedy` | `Binary Search` | `Sliding Window` | `Two Pointers` | `Heaps` | `Heap / Priority Queue` | `Hashing` | `Tries` | `Bit Manipulation` | `Math` | `Sorting` | `Searching` | `Sorting & Searching` | `Other`
  - `solving_status` (`string enum`, optional, default `Solved`): `Solved` | `Attempted` | `Revisit` | `Todo`
  - `solving_date` (`string`, optional, `YYYY-MM-DD`, defaults to today when `solving_status` is `Solved`)
  - `notes` (`string`, optional, max 5000 chars)
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "DSA problem added successfully",
  "data": {
    "problem_id": 101,
    "student_id": 1,
    "title": "Two Sum",
    "platform": "LeetCode",
    "problem_url": "https://leetcode.com/problems/two-sum/",
    "difficulty": "Easy",
    "topic": "Arrays",
    "solving_status": "Solved",
    "solving_date": "2026-12-18",
    "notes": "Hash map O(n) solution",
    "created_at": "2026-12-18T06:10:00Z",
    "updated_at": "2026-12-18T06:10:00Z"
  }
}
```
- **Errors:** `400` (validation error), `401` (unauthorized), `409 Conflict` (duplicate `title` + `platform` for the same student).

### 3.2 `GET /api/dsa`
- **Auth:** JWT Required
- **Query Params (all optional):** `page` (`1`), `per_page` (`10`), `difficulty`, `topic`, `platform`, `solving_status`, `start_date` (`YYYY-MM-DD`), `end_date` (`YYYY-MM-DD`), `search` (matches `title`), `sort_by` (`solving_date` | `created_at` | `difficulty`), `sort_order` (`asc` | `desc`).
- **Success Response (`200 OK`):** Paginated list of DSA problem objects in `data` + `meta`.

### 3.3 `GET /api/dsa/{id}`
- **Auth:** JWT Required
- **Success Response (`200 OK`):** Single DSA problem object.
- **Errors:** `401`, `404` (not found or does not belong to authenticated student).

### 3.4 `PUT /api/dsa/{id}`
- **Auth:** JWT Required
- **Request Body:** Any updatable fields from `POST /api/dsa`.
- **Success Response (`200 OK`):** Updated DSA problem object.
- **Errors:** `400`, `401`, `404`, `409` (duplicate `title` + `platform`).

### 3.5 `DELETE /api/dsa/{id}`
- **Auth:** JWT Required
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "DSA problem deleted successfully"
}
```
- **Errors:** `401`, `404`.

### 3.6 `GET /api/dsa/analytics`
- **Auth:** JWT Required
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "DSA analytics retrieved successfully",
  "data": {
    "total_problems": 45,
    "total_logged": 45,
    "total_solved": 38,
    "solving_percentage": 84.44,
    "by_difficulty": {
      "Easy": 20,
      "Medium": 18,
      "Hard": 7
    },
    "solved_by_difficulty": {
      "Easy": 18,
      "Medium": 15,
      "Hard": 5
    },
    "by_status": {
      "Solved": 38,
      "Attempted": 4,
      "Revisit": 2,
      "Todo": 1
    },
    "by_topic": [
      { "topic": "Arrays", "total": 12, "solved": 11, "solving_percentage": 91.67 },
      { "topic": "Graphs", "total": 8, "solved": 6, "solving_percentage": 75.0 }
    ],
    "by_platform": [
      { "platform": "LeetCode", "count": 35, "solved": 30 },
      { "platform": "GeeksforGeeks", "count": 10, "solved": 8 }
    ],
    "weekly_activity": [
      { "week": "2026-W50", "week_start": "2026-12-07", "solved_count": 6 },
      { "week": "2026-W51", "week_start": "2026-12-14", "solved_count": 9 }
    ],
    "monthly_activity": [
      { "month": "2026-11", "solved_count": 14 },
      { "month": "2026-12", "solved_count": 24 }
    ],
    "recent_solved": []
  }
}
```

---

## 4. Projects Module

### 4.1 `POST /api/projects`
- **Auth:** JWT Required
- **Request Body:**
  - `title` (`string`, **required**, 2–200 chars)
  - `description` (`string`, **required**, 5–5000 chars)
  - `technologies_used` (`array<string>`, **required**, non-empty list of strings)
  - `github_url` (`string`, optional, valid URL)
  - `deployment_url` (`string`, optional, valid URL)
  - `project_status` (`string enum`, optional, default `In Progress`): `Planned` | `In Progress` | `Completed` | `On Hold`
  - `start_date` (`string`, **required**, `YYYY-MM-DD`)
  - `completion_date` (`string`, optional, `YYYY-MM-DD`, `>= start_date`)
  - `skill_ids` (`array<integer>`, optional, IDs of student's own `technical_skills` to link via `project_skills`)
- **Success Response (`201 Created`):** Created project object including `technologies_used` and `linked_skills`.
- **Errors:** `400`, `401`.

### 4.2 `GET /api/projects`
- **Auth:** JWT Required
- **Query Params:** `page`, `per_page`, `project_status`, `search` (matches `title` or `technologies_used`), `sort_by` (`start_date` | `created_at`), `sort_order`.
- **Success Response (`200 OK`):** Paginated list of projects + `meta`.

### 4.3 `GET /api/projects/{id}`
- **Auth:** JWT Required
- **Success Response (`200 OK`):** Single project object.
- **Errors:** `401`, `404` (not found or does not belong to authenticated student).

### 4.4 `PUT /api/projects/{id}`
- **Auth:** JWT Required
- **Request Body:** Any updatable fields from `POST /api/projects`.
- **Success Response (`200 OK`):** Updated project object.
- **Errors:** `400`, `401`, `404`.

### 4.5 `DELETE /api/projects/{id}`
- **Auth:** JWT Required
- **Success Response (`200 OK`):** `{ "success": true, "message": "Project deleted successfully" }`
- **Errors:** `401`, `404`.

---

## 5. Technical Skills Module

### 5.1 `POST /api/skills`
- **Auth:** JWT Required
- **Request Body:**
  - `skill_name` (`string`, **required**, 1–100 chars, unique per student)
  - `skill_category` (`string enum`, **required**): `Programming Language` | `Programming Languages` | `Frontend` | `Frontend Development` | `Backend` | `Backend Development` | `Database` | `DevOps & Cloud` | `Data Science & ML` | `CS Fundamentals` | `Tools & Platforms` | `Tools and Platforms` | `Other`
  - `proficiency_level` (`string enum`, **required**): `Beginner` | `Intermediate` | `Advanced` | `Expert`
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Skill added successfully",
  "data": {
    "skill_id": 12,
    "student_id": 1,
    "skill_name": "Python",
    "skill_category": "Programming Language",
    "proficiency_level": "Advanced",
    "created_at": "2026-12-18T06:20:00Z",
    "updated_at": "2026-12-18T06:20:00Z"
  }
}
```
- **Errors:** `400`, `401`, `409 Conflict` (skill already exists for student).

### 5.2 `GET /api/skills`
- **Auth:** JWT Required
- **Query Params (optional):** `skill_category`, `proficiency_level`, `search`.
- **Success Response (`200 OK`):** List of skill objects in `data`.

### 5.3 `PUT /api/skills/{id}`
- **Auth:** JWT Required
- **Request Body:** Any of `skill_name`, `skill_category`, `proficiency_level`.
- **Success Response (`200 OK`):** Updated skill object.
- **Errors:** `400`, `401`, `404`, `409`.

### 5.4 `DELETE /api/skills/{id}`
- **Auth:** JWT Required
- **Success Response (`200 OK`):** `{ "success": true, "message": "Skill deleted successfully" }`
- **Errors:** `401`, `404`.

---

## 6. Mock Interviews Module

### 6.1 `POST /api/interviews`
- **Auth:** JWT Required
- **Request Body:**
  - `interview_date` (`string`, **required**, `YYYY-MM-DD`)
  - `company_name` (`string`, **required**, 2–150 chars)
  - `interview_type` (`string enum`, **required**): `Technical` | `DSA & Coding` | `System Design` | `HR` | `Behavioral` | `Full Loop`
  - `technical_score` (`number`, **required**, `0.00..10.00`)
  - `problem_solving_score` (`number`, **required**, `0.00..10.00`)
  - `communication_score` (`number`, **required**, `0.00..10.00`)
  - `hr_score` (`number`, **required**, `0.00..10.00`)
  - `feedback` (`string`, optional, max 5000 chars)
  - `improvement_notes` (`string`, optional, max 5000 chars)
- **Success Response (`201 Created`):** Created interview object + computed `overall_score` (`number`).
- **Errors:** `400`, `401`.

### 6.2 `GET /api/interviews`
- **Auth:** JWT Required
- **Query Params:** `page`, `per_page`, `interview_type`, `company_name` (alias `company`), `start_date` (`YYYY-MM-DD`), `end_date` (`YYYY-MM-DD`), `sort_by` (`interview_date` | `created_at`), `sort_order`.
- **Success Response (`200 OK`):** Paginated list of interview objects + `meta`.

### 6.3 `GET /api/interviews/{id}`
- **Auth:** JWT Required
- **Success Response (`200 OK`):** Single interview object.
- **Errors:** `401`, `403`, `404`.

### 6.4 `PUT /api/interviews/{id}`
- **Auth:** JWT Required
- **Request Body:** Any updatable fields from `POST /api/interviews`.
- **Success Response (`200 OK`):** Updated interview object.
- **Errors:** `400`, `401`, `403`, `404`.

### 6.5 `DELETE /api/interviews/{id}`
- **Auth:** JWT Required
- **Success Response (`200 OK`):** `{ "success": true, "message": "Mock interview deleted successfully" }`
- **Errors:** `401`, `403`, `404`.

### 6.6 `GET /api/interviews/analytics`
- **Auth:** JWT Required
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Mock interview analytics retrieved successfully",
  "data": {
    "total_interviews": 6,
    "average_scores": {
      "technical_score": 7.83,
      "problem_solving_score": 7.5,
      "communication_score": 8.17,
      "hr_score": 8.5,
      "overall_score": 8.0
    },
    "highest_overall_score": 8.75,
    "by_company": [
      { "company_name": "Acme Tech", "count": 3, "average_overall_score": 8.1 }
    ],
    "by_type": [
      { "interview_type": "Technical", "count": 3, "average_overall_score": 7.9 }
    ],
    "recent_trend": [
      { "interview_date": "2026-12-10", "overall_score": 7.25 },
      { "interview_date": "2026-12-17", "overall_score": 8.5 }
    ],
    "recent_interviews": [],
    "areas_requiring_improvement": {
      "weakest_dimension": "problem_solving_score",
      "weakest_average_score": 7.5,
      "low_scoring_dimensions": [],
      "recent_improvement_notes": []
    }
  }
}
```

---

## 7. Aptitude Performance Tracker Module

### 7.1 `POST /api/aptitude`
- **Auth:** JWT Required
- **Request Body:**
  - `test_date` (`string`, **required**, `YYYY-MM-DD`)
  - `category` (`string enum`, **required**): `Quantitative Aptitude` | `Logical Reasoning` | `Verbal Ability` | `Data Interpretation`
  - `total_questions` (`integer`, **required**, `>= 1`)
  - `correct_answers` (`integer`, **required**, `>= 0`)
  - `incorrect_answers` (`integer`, **required**, `>= 0`, and `correct_answers + incorrect_answers <= total_questions`)
  - `unattempted_questions` (`integer`, optional, `>= 0`; if supplied, `correct_answers + incorrect_answers + unattempted_questions` must equal `total_questions`)
  - `score` (`number`, **required**, `0.00..9999.99`)
  - `time_taken` (`integer`, **required**, `>= 1`, minutes)
- **Success Response (`201 Created`):** Created test record + derived `attempted_questions`, `unattempted_questions`, and `accuracy_percentage` (`round((correct_answers / attempted_questions) * 100, 2)` when `attempted_questions > 0`, else `0.0`).
- **Errors:** `400`, `401`.

### 7.2 `GET /api/aptitude`
- **Auth:** JWT Required
- **Query Params:** `page`, `per_page`, `category`, `start_date` (`YYYY-MM-DD`), `end_date` (`YYYY-MM-DD`), `search` (matches `category`), `sort_by` (`test_date` | `score` | `created_at`), `sort_order`.
- **Success Response (`200 OK`):** Paginated list of aptitude tests + `meta`.

### 7.3 `GET /api/aptitude/{id}`
- **Auth:** JWT Required
- **Success Response (`200 OK`):** Single aptitude test object.
- **Errors:** `401`, `403`, `404`.

### 7.4 `PUT /api/aptitude/{id}`
- **Auth:** JWT Required
- **Request Body:** Any updatable fields from `POST /api/aptitude` (re-validates `correct_answers + incorrect_answers <= total_questions`).
- **Success Response (`200 OK`):** Updated aptitude test object.
- **Errors:** `400`, `401`, `403`, `404`.

### 7.5 `DELETE /api/aptitude/{id}`
- **Auth:** JWT Required
- **Success Response (`200 OK`):** `{ "success": true, "message": "Aptitude test deleted successfully" }`
- **Errors:** `401`, `403`, `404`.

### 7.6 `GET /api/aptitude/analytics`
- **Auth:** JWT Required
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Aptitude analytics retrieved successfully",
  "data": {
    "total_tests": 8,
    "total_questions": 240,
    "total_questions_attempted": 240,
    "total_correct": 192,
    "total_incorrect": 48,
    "total_unattempted": 0,
    "overall_accuracy_percentage": 80.0,
    "average_score": 24.0,
    "highest_score": 29.0,
    "average_time_taken_minutes": 28.5,
    "by_category": [
      {
        "category": "Quantitative Aptitude",
        "tests_count": 3,
        "total_questions_attempted": 90,
        "total_correct": 75,
        "accuracy_percentage": 83.33,
        "average_score": 25.0
      }
    ],
    "category_performance": {},
    "weekly_activity": [],
    "monthly_activity": [],
    "recent_tests": [],
    "areas_requiring_improvement": {
      "weakest_category": "Logical Reasoning",
      "weakest_accuracy_percentage": 60.0,
      "low_accuracy_categories": []
    }
  }
}
```

---

## 8. Goal Management Module

### 8.1 `POST /api/goals`
- **Auth:** JWT Required
- **Request Body:**
  - `title` (`string`, **required**, 2–200 chars)
  - `description` (`string`, optional, max 2000 chars)
  - `goal_type` (`string enum`, **required**): `Daily` | `Weekly` | `Monthly`
  - `target_value` (`integer`, **required**, `>= 1`)
  - `current_progress` (`integer`, optional, default `0`, `>= 0`)
  - `start_date` (`string`, **required**, `YYYY-MM-DD`)
  - `deadline` (`string`, **required**, `YYYY-MM-DD`, `>= start_date`)
  - `status` (`string enum`, optional, default `Not Started`): `Not Started` | `In Progress` | `Completed` | `Missed`
- **Success Response (`201 Created`):** Created goal object + derived `completion_percentage`.
- **Errors:** `400`, `401`.

### 8.2 `GET /api/goals`
- **Auth:** JWT Required
- **Query Params:** `page`, `per_page`, `goal_type`, `status`, `deadline` (`YYYY-MM-DD`), `start_date` (`YYYY-MM-DD`), `end_date` (`YYYY-MM-DD`), `search` (matches `title`), `sort_by` (`deadline` | `created_at`), `sort_order`.
- **Success Response (`200 OK`):** Paginated list of goals + `meta`.

### 8.3 `GET /api/goals/{id}`
- **Auth:** JWT Required
- **Success Response (`200 OK`):** Goal object including `progress_history` array ordered newest first.
- **Errors:** `401`, `403`, `404`.

### 8.4 `PUT /api/goals/{id}`
- **Auth:** JWT Required
- **Request Body:** Any updatable fields from `POST /api/goals`.
- **Success Response (`200 OK`):** Updated goal object.
- **Errors:** `400`, `401`, `403`, `404`.

### 8.5 `DELETE /api/goals/{id}`
- **Auth:** JWT Required
- **Success Response (`200 OK`):** `{ "success": true, "message": "Goal deleted successfully" }`
- **Errors:** `401`, `403`, `404`.

### 8.6 `POST /api/goals/{id}/progress`
Logs an incremental progress update in `goal_progress_history` and updates `goals.current_progress` and `goals.status` (`Completed` if `current_progress >= target_value`, else `In Progress` if `> 0`).
- **Auth:** JWT Required
- **Request Body:**
  - `progress_increment` (`integer`, **required**, non-zero; resulting progress cannot be `< 0`)
  - `notes` (`string`, optional, max 500 chars)
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Goal progress updated successfully",
  "data": {
    "goal": {
      "goal_id": 5,
      "title": "Solve 20 Graph Problems",
      "target_value": 20,
      "current_progress": 12,
      "completion_percentage": 60.0,
      "status": "In Progress"
    },
    "progress_entry": {
      "progress_id": 14,
      "progress_increment": 3,
      "progress_value_after": 12,
      "notes": "Solved BFS/DFS problems",
      "logged_at": "2026-12-18T07:00:00Z"
    }
  }
}
```
- **Errors:** `400`, `401`, `403`, `404`.

### 8.7 `GET /api/goals/analytics`
- **Auth:** JWT Required
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Goal analytics retrieved successfully",
  "data": {
    "total_goals": 5,
    "completed_goals": 2,
    "in_progress_goals": 2,
    "not_started_goals": 1,
    "missed_goals": 0,
    "overdue_goals": 0,
    "overall_completion_percentage": 68.5,
    "daily_summary": {},
    "weekly_summary": {},
    "monthly_summary": {},
    "by_type": [],
    "completion_trends": [],
    "upcoming_deadlines": [],
    "recent_progress_updates": []
  }
}
```

---

## 9. Dashboard & Analytics Module

### 9.1 `GET /api/dashboard`
Aggregates key summary cards, welcome details, and placement readiness score for the main dashboard.
- **Auth:** JWT Required
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Dashboard data retrieved successfully",
  "data": {
    "profile_completed": true,
    "welcome": {
      "student_name": "Rahul Sharma",
      "username": "rahul_dev",
      "profile_completed": true,
      "profile_completion_percentage": 91.67,
      "graduation_year": 2027,
      "department": "CSE"
    },
    "dsa_summary": {
      "total_problems": 45,
      "total_solved": 38,
      "easy_solved": 18,
      "medium_solved": 15,
      "hard_solved": 5
    },
    "projects_summary": {
      "total": 4,
      "completed": 2,
      "in_progress": 2,
      "completion_percentage": 50.0
    },
    "skills_count": 10,
    "aptitude_summary": {
      "total_tests": 8,
      "overall_accuracy_percentage": 80.0,
      "average_score": 24.0
    },
    "interviews_summary": {
      "total_interviews": 6,
      "average_overall_score": 8.0
    },
    "goals_summary": {
      "total_goals": 5,
      "active_goals": 3,
      "completed_goals": 2,
      "overdue_goals": 0,
      "average_completion_percentage": 68.5
    },
    "placement_readiness_score": 76.4,
    "readiness": {
      "placement_readiness_score": 76.4,
      "readiness_level": "Interview Ready",
      "breakdown": {}
    }
  }
}
```

### 9.2 `GET /api/analytics/overview`
Detailed cross-module statistics (`dsa`, `projects`, `skills`, `mock_interviews`, `aptitude`, `goals`, and `readiness`).
- **Auth:** JWT Required
- **Success Response (`200 OK`):** Full aggregated breakdown across all modules.

### 9.3 `GET /api/analytics/trends`
- **Auth:** JWT Required
- **Query Params:** `period` (`weekly` | `monthly`, default `weekly`), `limit` (integer `1..24`, default `8`).
- **Success Response (`200 OK`):** Chart.js-ready `labels` and time-bucketed arrays (`dsa_solved`, `aptitude_practice`, `mock_interviews`, `project_completion`, `goal_progress`).

### 9.4 `GET /api/analytics/improvements`
Identifies weakest DSA topics (`dsa_weak_topics`), lowest-accuracy aptitude categories (`aptitude_weak_categories`), lowest mock interview score dimensions (`interview_weak_dimensions`), overdue/behind-schedule goals (`overdue_or_behind_goals`), incomplete projects (`incomplete_projects`), and data-driven `recommendations` computed strictly from database records.
- **Auth:** JWT Required
- **Success Response (`200 OK`):** Data-driven improvement insights and weak-area metrics (`has_sufficient_data` indicates whether records exist).

### 9.5 `GET /api/analytics/readiness`
- **Auth:** JWT Required
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Placement readiness score calculated successfully",
  "data": {
    "placement_readiness_score": 76.4,
    "readiness_level": "Interview Ready",
    "weights": {
      "dsa": 30.0,
      "projects": 20.0,
      "skills": 15.0,
      "interviews": 15.0,
      "aptitude": 10.0,
      "goals": 10.0
    },
    "breakdown": {
      "dsa_score": 21.8,
      "dsa_max": 30.0,
      "projects_score": 16.0,
      "projects_max": 20.0,
      "skills_score": 11.25,
      "skills_max": 15.0,
      "projects_skills_score": 27.25,
      "projects_skills_max": 35.0,
      "interview_score": 12.0,
      "interview_max": 15.0,
      "aptitude_score": 8.0,
      "aptitude_max": 10.0,
      "goals_score": 7.35,
      "goals_max": 10.0
    },
    "categories": [],
    "improvement_opportunities": []
  }
}
```

---

## 10. Weekly Aptitude Challenge Module

One shared 20-question assessment (100 marks, 30 minutes, covering Quantitative Aptitude, Logical Reasoning, Verbal Ability, and Data Interpretation) is generated every Monday and stored in `weekly_aptitude_challenges` + `weekly_aptitude_questions`.

### 10.1 `GET /api/weekly-challenge/current`
- **Auth:** JWT Required
- **Success Response (`200 OK`):** Current week's challenge metadata (`week_key`, `week_start_date`, `week_end_date`, `total_questions`, `total_marks`, `time_limit_minutes`, `categories`, `availability_status` = `available | in_progress | completed`, `attempt`).

### 10.2 `GET /api/weekly-challenge/{challenge_id}`
- **Auth:** JWT Required
- **Success Response (`200 OK`):** Challenge metadata and authenticated student's attempt status (`404` if not found).

### 10.3 `POST /api/weekly-challenge/{challenge_id}/start`
- **Auth:** JWT Required
- **Success Response (`200 OK`):** Creates or resumes an `in_progress` attempt and returns `{ challenge, attempt, questions }` (without `correct_option` or `explanation`). Returns `409 Conflict` if already completed.

### 10.4 `PUT /api/weekly-challenge/attempts/{attempt_id}/progress`
- **Auth:** JWT Required (Attempt Owner)
- **Request Body:** `{ "answers": [{ "question_id": 1, "selected_option": "B", "marked_for_review": false }] }`
- **Success Response (`200 OK`):** `{ "attempt_id": 1, "remaining_seconds": 1620, "saved_count": 4 }`. Auto-finalizes with `409` if timer has expired.

### 10.5 `POST /api/weekly-challenge/{challenge_id}/submit`
- **Auth:** JWT Required (Attempt Owner)
- **Request Body:** `{ "attempt_id": 1, "answers": [...], "timed_out": false }`
- **Success Response (`201 Created`):** Server-graded `{ challenge, attempt, performance_summary, category_breakdown, difficulty_breakdown, answer_review }`. Returns `409 Conflict` on duplicate submission.

### 10.6 `GET /api/weekly-challenge/history`
- **Auth:** JWT Required
- **Success Response (`200 OK`):** `{ summary, items, trend }` of the student's completed weekly challenges across weeks.

### 10.7 `GET /api/weekly-challenge/results/{attempt_id}`
- **Auth:** JWT Required (Attempt Owner)
- **Success Response (`200 OK`):** Full graded breakdown and question-by-question `answer_review` with explanations and concept references (`403` for another student's attempt, `400` if still `in_progress`).
