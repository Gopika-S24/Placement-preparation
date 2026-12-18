# Data Dictionary

**Database:** `placement_prep_db`  
All columns use `snake_case`. Timestamps use UTC `DATETIME` (serialized as ISO 8601 `YYYY-MM-DDTHH:MM:SSZ`); dates use `DATE` (`YYYY-MM-DD`).

---

## 1. `students`

| Field Name | Data Type | Nullable | Default | Allowed Values / Format | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `student_id` | `BIGINT UNSIGNED` | No | `AUTO_INCREMENT` | Positive integer | Primary key identifying a student account. |
| `username` | `VARCHAR(50)` | No | — | Unique, 3–50 chars (`[a-zA-Z0-9_.-]`) | Login username chosen during registration. |
| `password_hash` | `VARCHAR(255)` | No | — | Werkzeug PBKDF2/scrypt hash | Salted password hash (never returned in API responses). |
| `is_profile_completed` | `BOOLEAN` | No | `FALSE` | `true` / `false` | Indicates whether first-login profile setup has been submitted. |
| `is_active` | `BOOLEAN` | No | `TRUE` | `true` / `false` | Indicates whether the student account is active. |
| `last_login_at` | `DATETIME` | Yes | `NULL` | ISO 8601 UTC timestamp | Timestamp of the most recent login. |
| `created_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Record creation timestamp. |
| `updated_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Last modification timestamp. |

---

## 2. `student_profiles`

| Field Name | Data Type | Nullable | Default | Allowed Values / Format | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `profile_id` | `BIGINT UNSIGNED` | No | `AUTO_INCREMENT` | Positive integer | Primary key for student profile. |
| `student_id` | `BIGINT UNSIGNED` | No | — | Unique FK -> `students.student_id` | Owner student ID (1:1 relationship). |
| `full_name` | `VARCHAR(120)` | No | — | 2–120 chars | Student's full name. |
| `email` | `VARCHAR(150)` | No | — | Unique valid email address | Primary contact email. |
| `phone` | `VARCHAR(20)` | Yes | `NULL` | 7–20 chars (digits/`+`/`-`/spaces) | Contact phone number. |
| `college_name` | `VARCHAR(180)` | No | — | 2–180 chars | Institution or university name. |
| `degree` | `VARCHAR(100)` | No | — | 2–100 chars (e.g., `B.Tech`, `MCA`) | Degree program name. |
| `branch` | `VARCHAR(100)` | No | — | 2–100 chars (e.g., `CSE`, `IT`) | Academic specialization or department. |
| `graduation_year` | `SMALLINT UNSIGNED` | No | — | Integer `2000`–`2100` | Expected or actual graduation year. |
| `cgpa` | `DECIMAL(4,2)` | Yes | `NULL` | `0.00`–`10.00` | Cumulative Grade Point Average. |
| `target_role` | `VARCHAR(120)` | Yes | `NULL` | Max 120 chars | Target placement role (e.g., `Software Engineer`). |
| `preferred_language` | `VARCHAR(50)` | Yes | `NULL` | Max 50 chars | Primary coding language (e.g., `Python`, `Java`, `C++`). |
| `bio` | `TEXT` | Yes | `NULL` | Max 2000 chars | Short technical summary or career objective. |
| `leetcode_username` | `VARCHAR(80)` | Yes | `NULL` | Max 80 chars | LeetCode handle. |
| `github_url` | `VARCHAR(255)` | Yes | `NULL` | Valid `http://` or `https://` URL | GitHub profile URL. |
| `linkedin_url` | `VARCHAR(255)` | Yes | `NULL` | Valid `http://` or `https://` URL | LinkedIn profile URL. |
| `portfolio_url` | `VARCHAR(255)` | Yes | `NULL` | Valid `http://` or `https://` URL | Personal portfolio website URL. |
| `resume_filename` | `VARCHAR(255)` | Yes | `NULL` | Sanitized filename (`.pdf`, `.doc`, `.docx`) | Stored resume display filename. |
| `resume_path` | `VARCHAR(500)` | Yes | `NULL` | Server-relative upload path | Internal storage path (not exposed raw if unnecessary). |
| `resume_mime_type` | `VARCHAR(100)` | Yes | `NULL` | `application/pdf`, `application/msword`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document` | MIME type of uploaded resume. |
| `resume_size_bytes` | `INT UNSIGNED` | Yes | `NULL` | `1`–`5242880` (max 5 MB) | File size in bytes. |
| `resume_uploaded_at` | `DATETIME` | Yes | `NULL` | ISO 8601 UTC timestamp | Timestamp of the most recent resume upload. |
| `created_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Record creation timestamp. |
| `updated_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Last modification timestamp. |

---

## 3. `revoked_tokens`

| Field Name | Data Type | Nullable | Default | Allowed Values / Format | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `token_id` | `BIGINT UNSIGNED` | No | `AUTO_INCREMENT` | Positive integer | Primary key. |
| `jti` | `VARCHAR(64)` | No | — | Unique UUID/JWT ID string | Unique JWT identifier (`jti` claim). |
| `student_id` | `BIGINT UNSIGNED` | No | — | FK -> `students.student_id` | Student who owned the revoked token. |
| `revoked_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | When logout revoked the token. |
| `expires_at` | `DATETIME` | No | — | ISO 8601 UTC timestamp | Original token expiration time. |

---

## 4. `dsa_problems`

| Field Name | Data Type | Nullable | Default | Allowed Values / Format | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `problem_id` | `BIGINT UNSIGNED` | No | `AUTO_INCREMENT` | Positive integer | Primary key for DSA problem entry. |
| `student_id` | `BIGINT UNSIGNED` | No | — | FK -> `students.student_id` | Owner student ID. |
| `title` | `VARCHAR(200)` | No | — | 2–200 chars | Problem title (e.g., `Two Sum`). |
| `platform` | `ENUM` | No | — | `LeetCode`, `GeeksforGeeks`, `HackerRank`, `Codeforces`, `CodeChef`, `InterviewBit`, `Other` | Coding platform. |
| `problem_url` | `VARCHAR(500)` | Yes | `NULL` | Valid `http://` or `https://` URL | Direct link to problem statement. |
| `difficulty` | `ENUM` | No | — | `Easy`, `Medium`, `Hard` | Problem difficulty tier. |
| `topic` | `ENUM` | No | — | `Arrays`, `Strings`, `Linked List`, `Linked Lists`, `Stacks`, `Queues`, `Stacks & Queues`, `Trees`, `Binary Search Trees`, `Graphs`, `Dynamic Programming`, `Backtracking`, `Recursion & Backtracking`, `Greedy`, `Binary Search`, `Sliding Window`, `Two Pointers`, `Heaps`, `Heap / Priority Queue`, `Hashing`, `Tries`, `Bit Manipulation`, `Math`, `Sorting`, `Searching`, `Sorting & Searching`, `Other` | Primary DSA topic. |
| `solving_status` | `ENUM` | No | `'Solved'` | `Solved`, `Attempted`, `Revisit`, `Todo` | Current solving state. |
| `solving_date` | `DATE` | Yes | `NULL` | `YYYY-MM-DD` | Date problem was solved/logged. |
| `notes` | `TEXT` | Yes | `NULL` | Max 5000 chars | Approach, time/space complexity, or edge-case notes. |
| `created_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Record creation timestamp. |
| `updated_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Last modification timestamp. |

---

## 5. `projects`

| Field Name | Data Type | Nullable | Default | Allowed Values / Format | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `project_id` | `BIGINT UNSIGNED` | No | `AUTO_INCREMENT` | Positive integer | Primary key for project. |
| `student_id` | `BIGINT UNSIGNED` | No | — | FK -> `students.student_id` | Owner student ID. |
| `title` | `VARCHAR(200)` | No | — | 2–200 chars | Project name. |
| `description` | `TEXT` | No | — | 5–5000 chars | Summary of architecture, features, and impact. |
| `technologies_used` | `JSON` | No | — | Non-empty JSON array of strings | Technologies/frameworks used (e.g., `["React.js", "Flask", "MySQL"]`). |
| `github_url` | `VARCHAR(500)` | Yes | `NULL` | Valid `http://` or `https://` URL | Source repository URL. |
| `deployment_url` | `VARCHAR(500)` | Yes | `NULL` | Valid `http://` or `https://` URL | Live deployed application URL. |
| `project_status` | `ENUM` | No | `'In Progress'` | `Planned`, `In Progress`, `Completed`, `On Hold` | Current project lifecycle status. |
| `start_date` | `DATE` | No | — | `YYYY-MM-DD` | Project start date. |
| `completion_date` | `DATE` | Yes | `NULL` | `YYYY-MM-DD` (`>= start_date`) | Completion date if finished. |
| `created_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Record creation timestamp. |
| `updated_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Last modification timestamp. |

---

## 6. `technical_skills`

| Field Name | Data Type | Nullable | Default | Allowed Values / Format | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `skill_id` | `BIGINT UNSIGNED` | No | `AUTO_INCREMENT` | Positive integer | Primary key for technical skill. |
| `student_id` | `BIGINT UNSIGNED` | No | — | FK -> `students.student_id` | Owner student ID. |
| `skill_name` | `VARCHAR(100)` | No | — | 1–100 chars, unique per student | Skill name (e.g., `Python`, `React.js`, `SQL`). |
| `skill_category` | `ENUM` | No | — | `Programming Language`, `Programming Languages`, `Frontend`, `Frontend Development`, `Backend`, `Backend Development`, `Database`, `DevOps & Cloud`, `Data Science & ML`, `CS Fundamentals`, `Tools & Platforms`, `Tools and Platforms`, `Other` | Skill domain category. |
| `proficiency_level` | `ENUM` | No | — | `Beginner`, `Intermediate`, `Advanced`, `Expert` | Self-assessed mastery level. |
| `created_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Record creation timestamp. |
| `updated_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Last modification timestamp. |

---

## 7. `project_skills`

| Field Name | Data Type | Nullable | Default | Allowed Values / Format | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `project_id` | `BIGINT UNSIGNED` | No | — | Composite PK, FK -> `projects.project_id` | Linked project ID. |
| `skill_id` | `BIGINT UNSIGNED` | No | — | Composite PK, FK -> `technical_skills.skill_id` | Linked skill ID (must belong to same student). |
| `created_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Association creation timestamp. |

---

## 8. `mock_interviews`

| Field Name | Data Type | Nullable | Default | Allowed Values / Format | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `interview_id` | `BIGINT UNSIGNED` | No | `AUTO_INCREMENT` | Positive integer | Primary key for mock interview. |
| `student_id` | `BIGINT UNSIGNED` | No | — | FK -> `students.student_id` | Owner student ID. |
| `interview_date` | `DATE` | No | — | `YYYY-MM-DD` | Date mock interview took place. |
| `company_name` | `VARCHAR(150)` | No | — | 2–150 chars | Target or simulated company name. |
| `interview_type` | `ENUM` | No | — | `Technical`, `DSA & Coding`, `System Design`, `HR`, `Behavioral`, `Full Loop` | Format of the mock interview. |
| `technical_score` | `DECIMAL(4,2)` | No | — | `0.00`–`10.00` | Technical knowledge score out of 10. |
| `problem_solving_score` | `DECIMAL(4,2)` | No | — | `0.00`–`10.00` | Problem-solving & coding score out of 10. |
| `communication_score` | `DECIMAL(4,2)` | No | — | `0.00`–`10.00` | Clarity and communication score out of 10. |
| `hr_score` | `DECIMAL(4,2)` | No | — | `0.00`–`10.00` | Behavioral/HR fit score out of 10. |
| `feedback` | `TEXT` | Yes | `NULL` | Max 5000 chars | Interviewer feedback summary. |
| `improvement_notes` | `TEXT` | Yes | `NULL` | Max 5000 chars | Actionable follow-up notes. |
| `created_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Record creation timestamp. |
| `updated_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Last modification timestamp. |

*Derived API field (not stored):*
- `overall_score = round((technical_score + problem_solving_score + communication_score + hr_score) / 4, 2)`

---

## 9. `aptitude_tests`

| Field Name | Data Type | Nullable | Default | Allowed Values / Format | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `test_id` | `BIGINT UNSIGNED` | No | `AUTO_INCREMENT` | Positive integer | Primary key for aptitude test record. |
| `student_id` | `BIGINT UNSIGNED` | No | — | FK -> `students.student_id` | Owner student ID. |
| `test_date` | `DATE` | No | — | `YYYY-MM-DD` | Date test was taken. |
| `category` | `ENUM` | No | — | `Quantitative Aptitude`, `Logical Reasoning`, `Verbal Ability`, `Data Interpretation` | Aptitude test category. |
| `total_questions` | `INT UNSIGNED` | No | — | Integer `>= 1` | Total questions in the test. |
| `correct_answers` | `INT UNSIGNED` | No | — | Integer `>= 0` (`correct + incorrect <= total`) | Number of correct answers. |
| `incorrect_answers` | `INT UNSIGNED` | No | — | Integer `>= 0` (`correct + incorrect <= total`) | Number of incorrect answers. |
| `score` | `DECIMAL(6,2)` | No | — | Decimal `>= 0.00` | Numeric score achieved on the test. |
| `time_taken` | `INT UNSIGNED` | No | — | Integer `>= 1` | Total duration taken in minutes. |
| `created_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Record creation timestamp. |
| `updated_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Last modification timestamp. |

*Derived API fields (not stored):*
- `attempted_questions = correct_answers + incorrect_answers`
- `unattempted_questions = total_questions - attempted_questions`
- `accuracy_percentage = round((correct_answers / attempted_questions) * 100, 2)` (or `0.0` when `attempted_questions == 0`)

---

## 10. `goals`

| Field Name | Data Type | Nullable | Default | Allowed Values / Format | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `goal_id` | `BIGINT UNSIGNED` | No | `AUTO_INCREMENT` | Positive integer | Primary key for goal. |
| `student_id` | `BIGINT UNSIGNED` | No | — | FK -> `students.student_id` | Owner student ID. |
| `title` | `VARCHAR(200)` | No | — | 2–200 chars | Goal title (e.g., `Solve 25 DP problems`). |
| `description` | `TEXT` | Yes | `NULL` | Max 2000 chars | Detailed goal description. |
| `goal_type` | `ENUM` | No | — | `Daily`, `Weekly`, `Monthly` | Goal cadence. |
| `target_value` | `INT UNSIGNED` | No | — | Integer `>= 1` | Target numeric count to complete the goal. |
| `current_progress` | `INT UNSIGNED` | No | `0` | Integer `>= 0` | Current accumulated progress. |
| `start_date` | `DATE` | No | — | `YYYY-MM-DD` | Goal start date. |
| `deadline` | `DATE` | No | — | `YYYY-MM-DD` (`>= start_date`) | Target completion deadline. |
| `status` | `ENUM` | No | `'Not Started'` | `Not Started`, `In Progress`, `Completed`, `Missed` | Current goal status. |
| `created_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Record creation timestamp. |
| `updated_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Last modification timestamp. |

*Derived API fields (not stored):*
- `completion_percentage = min(round((current_progress / target_value) * 100, 2), 100.0)` (or `0.0` if `target_value <= 0`)
- `is_overdue = (status != 'Completed') and (status == 'Missed' or deadline < today)`

---

## 11. `goal_progress_history`

| Field Name | Data Type | Nullable | Default | Allowed Values / Format | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `progress_id` | `BIGINT UNSIGNED` | No | `AUTO_INCREMENT` | Positive integer | Primary key for progress log entry. |
| `goal_id` | `BIGINT UNSIGNED` | No | — | FK -> `goals.goal_id` | Target goal ID. |
| `student_id` | `BIGINT UNSIGNED` | No | — | FK -> `students.student_id` | Owner student ID. |
| `progress_increment` | `INT` | No | — | Non-zero integer | Progress delta added to the goal. |
| `progress_value_after` | `INT UNSIGNED` | No | — | Integer `>= 0` | Snapshot of `goals.current_progress` after update. |
| `notes` | `VARCHAR(500)` | Yes | `NULL` | Max 500 chars | Optional note explaining the progress log. |
| `logged_at` | `DATETIME` | No | `CURRENT_TIMESTAMP` | ISO 8601 UTC timestamp | Timestamp when progress was logged. |

---

## 12. Derived Dashboard & Readiness Metrics (Computed, Not Stored)

- `profile_completion_percentage`: Percentage of 12 key profile fields (`full_name`, `email`, `phone`, `college_name`, `degree`, `branch`, `graduation_year`, `cgpa`, `target_role`, `preferred_language`, `github_url`, `resume_path`) populated in `student_profiles`.
- `placement_readiness_score` (`0.00`–`100.00`): Weighted sum across configurable `READINESS_WEIGHTS` (default: DSA `30%`, Projects `20%`, Technical Skills `15%`, Mock Interviews `15%`, Aptitude `10%`, Goals `10%`).
  - **DSA (`30%`):** `min((easy_solved * 1 + medium_solved * 2 + hard_solved * 3) / 150, 1.0) * weight`
  - **Projects (`20%`):** `(0.85 * min(completed / 3, 1.0) + 0.15 * min(completed_with_links / 2, 1.0)) * weight` (0 if `completed == 0`)
  - **Technical Skills (`15%`):** `(0.70 * min(sum(proficiency_weight) / 24, 1.0) + 0.30 * min(distinct_categories / 4, 1.0)) * weight` (0 if `count == 0`)
  - **Mock Interviews (`15%`):** `(avg_overall_score / 10) * (0.7 + 0.3 * min(total_interviews / 3, 1.0)) * weight` (0 if `total_interviews == 0`)
  - **Aptitude (`10%`):** `(overall_accuracy / 100) * (0.7 + 0.3 * min(total_tests / 4, 1.0)) * weight` (0 if `total_tests == 0`)
  - **Goals (`10%`):** `(0.6 * (avg_completion / 100) + 0.4 * (completed_goals / total_goals)) * (0.7 + 0.3 * min(total_goals / 3, 1.0)) * weight` (0 if `total_goals == 0`)
