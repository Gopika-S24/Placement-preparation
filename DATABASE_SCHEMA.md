# Database Schema Specification

**Database Name:** `placement_prep_db`  
**Engine:** MySQL 8.0+ (`InnoDB`, `utf8mb4`, `utf8mb4_unicode_ci`)  
**Naming Convention:** `snake_case` for all tables, columns, constraints, and indexes.

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    students ||--o| student_profiles : "has profile"
    students ||--o{ revoked_tokens : "revokes JWTs"
    students ||--o{ dsa_problems : "tracks"
    students ||--o{ projects : "builds"
    students ||--o{ technical_skills : "possesses"
    students ||--o{ mock_interviews : "completes"
    students ||--o{ aptitude_tests : "takes"
    students ||--o{ goals : "sets"
    students ||--o{ goal_progress_history : "logs"
    goals ||--o{ goal_progress_history : "records history"
    projects ||--o{ project_skills : "uses"
    technical_skills ||--o{ project_skills : "linked in"

    students {
        BIGINT student_id PK
        VARCHAR username UK
        VARCHAR password_hash
        BOOLEAN is_profile_completed
        BOOLEAN is_active
        DATETIME last_login_at
        DATETIME created_at
        DATETIME updated_at
    }

    student_profiles {
        BIGINT profile_id PK
        BIGINT student_id FK, UK
        VARCHAR full_name
        VARCHAR email UK
        VARCHAR phone
        VARCHAR college_name
        VARCHAR degree
        VARCHAR branch
        SMALLINT graduation_year
        DECIMAL cgpa
        VARCHAR target_role
        VARCHAR preferred_language
        TEXT bio
        VARCHAR leetcode_username
        VARCHAR github_url
        VARCHAR linkedin_url
        VARCHAR portfolio_url
        VARCHAR resume_filename
        VARCHAR resume_path
        VARCHAR resume_mime_type
        INT resume_size_bytes
        DATETIME resume_uploaded_at
        DATETIME created_at
        DATETIME updated_at
    }

    revoked_tokens {
        BIGINT token_id PK
        VARCHAR jti UK
        BIGINT student_id FK
        DATETIME revoked_at
        DATETIME expires_at
    }

    dsa_problems {
        BIGINT problem_id PK
        BIGINT student_id FK
        VARCHAR title
        ENUM platform
        VARCHAR problem_url
        ENUM difficulty
        ENUM topic
        ENUM solving_status
        DATE solving_date
        TEXT notes
        DATETIME created_at
        DATETIME updated_at
    }

    projects {
        BIGINT project_id PK
        BIGINT student_id FK
        VARCHAR title
        TEXT description
        JSON technologies_used
        VARCHAR github_url
        VARCHAR deployment_url
        ENUM project_status
        DATE start_date
        DATE completion_date
        DATETIME created_at
        DATETIME updated_at
    }

    technical_skills {
        BIGINT skill_id PK
        BIGINT student_id FK
        VARCHAR skill_name
        ENUM skill_category
        ENUM proficiency_level
        DATETIME created_at
        DATETIME updated_at
    }

    project_skills {
        BIGINT project_id PK, FK
        BIGINT skill_id PK, FK
        DATETIME created_at
    }

    mock_interviews {
        BIGINT interview_id PK
        BIGINT student_id FK
        DATE interview_date
        VARCHAR company_name
        ENUM interview_type
        DECIMAL technical_score
        DECIMAL problem_solving_score
        DECIMAL communication_score
        DECIMAL hr_score
        TEXT feedback
        TEXT improvement_notes
        DATETIME created_at
        DATETIME updated_at
    }

    aptitude_tests {
        BIGINT test_id PK
        BIGINT student_id FK
        DATE test_date
        ENUM category
        INT total_questions
        INT correct_answers
        INT incorrect_answers
        DECIMAL score
        INT time_taken
        DATETIME created_at
        DATETIME updated_at
    }

    goals {
        BIGINT goal_id PK
        BIGINT student_id FK
        VARCHAR title
        TEXT description
        ENUM goal_type
        INT target_value
        INT current_progress
        DATE start_date
        DATE deadline
        ENUM status
        DATETIME created_at
        DATETIME updated_at
    }

    goal_progress_history {
        BIGINT progress_id PK
        BIGINT goal_id FK
        BIGINT student_id FK
        INT progress_increment
        INT progress_value_after
        VARCHAR notes
        DATETIME logged_at
    }
```

---

## 2. Relationship Summary

| Relationship | Cardinality | Foreign Key | Cascade Behavior | Description |
| :--- | :--- | :--- | :--- | :--- |
| `students` -> `student_profiles` | 1 : 0..1 | `student_profiles.student_id` | `ON DELETE CASCADE` | Separates authentication credentials from academic/technical profile data. |
| `students` -> `revoked_tokens` | 1 : N | `revoked_tokens.student_id` | `ON DELETE CASCADE` | Tracks revoked JWT `jti` identifiers on logout. |
| `students` -> `dsa_problems` | 1 : N | `dsa_problems.student_id` | `ON DELETE CASCADE` | Each student logs multiple DSA problems across topics and platforms. |
| `students` -> `projects` | 1 : N | `projects.student_id` | `ON DELETE CASCADE` | Each student tracks multiple projects. |
| `students` -> `technical_skills` | 1 : N | `technical_skills.student_id` | `ON DELETE CASCADE` | Each student records unique skills (`uq_student_skill_name`). |
| `projects` <-> `technical_skills` | M : N | `project_skills.project_id`, `project_skills.skill_id` | `ON DELETE CASCADE` | Optional normalized link between a project and tracked student skills. |
| `students` -> `mock_interviews` | 1 : N | `mock_interviews.student_id` | `ON DELETE CASCADE` | Each student tracks multiple mock interviews and multi-axis scores. |
| `students` -> `aptitude_tests` | 1 : N | `aptitude_tests.student_id` | `ON DELETE CASCADE` | Each student tracks multiple aptitude test attempts by category. |
| `students` -> `goals` | 1 : N | `goals.student_id` | `ON DELETE CASCADE` | Each student sets daily, weekly, and monthly goals. |
| `goals` -> `goal_progress_history` | 1 : N | `goal_progress_history.goal_id` | `ON DELETE CASCADE` | Audit log of progress increments toward a goal. |

---

## 3. Table Definitions

### 3.1 `students`
Stores authentication credentials and first-login profile completion flag.

| Column | Type | Null | Default | Constraints / Indexes |
| :--- | :--- | :--- | :--- | :--- |
| `student_id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `username` | `VARCHAR(50)` | NO | — | `UNIQUE KEY uq_students_username` |
| `password_hash` | `VARCHAR(255)` | NO | — | Stored via Werkzeug password hashing |
| `is_profile_completed` | `BOOLEAN` | NO | `FALSE` | Controls first-login redirect to Profile Setup |
| `is_active` | `BOOLEAN` | NO | `TRUE` | Account active status |
| `last_login_at` | `DATETIME` | YES | `NULL` | Updated on successful login |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | — |
| `updated_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` |

### 3.2 `student_profiles`
Stores academic info, coding handles, and resume metadata.

| Column | Type | Null | Default | Constraints / Indexes |
| :--- | :--- | :--- | :--- | :--- |
| `profile_id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `student_id` | `BIGINT UNSIGNED` | NO | — | `UNIQUE`, `FK -> students(student_id)` |
| `full_name` | `VARCHAR(120)` | NO | — | — |
| `email` | `VARCHAR(150)` | NO | — | `UNIQUE KEY uq_student_profiles_email` |
| `phone` | `VARCHAR(20)` | YES | `NULL` | — |
| `college_name` | `VARCHAR(180)` | NO | — | — |
| `degree` | `VARCHAR(100)` | NO | — | — |
| `branch` | `VARCHAR(100)` | NO | — | — |
| `graduation_year` | `SMALLINT UNSIGNED` | NO | — | `INDEX`, `CHECK (2000..2100)` |
| `cgpa` | `DECIMAL(4,2)` | YES | `NULL` | `CHECK (0.00..10.00)` |
| `target_role` | `VARCHAR(120)` | YES | `NULL` | — |
| `preferred_language` | `VARCHAR(50)` | YES | `NULL` | — |
| `bio` | `TEXT` | YES | `NULL` | — |
| `leetcode_username` | `VARCHAR(80)` | YES | `NULL` | — |
| `github_url` | `VARCHAR(255)` | YES | `NULL` | — |
| `linkedin_url` | `VARCHAR(255)` | YES | `NULL` | — |
| `portfolio_url` | `VARCHAR(255)` | YES | `NULL` | — |
| `resume_filename` | `VARCHAR(255)` | YES | `NULL` | Sanitized original/stored filename |
| `resume_path` | `VARCHAR(500)` | YES | `NULL` | Server-relative path inside `uploads/` |
| `resume_mime_type` | `VARCHAR(100)` | YES | `NULL` | e.g., `application/pdf` |
| `resume_size_bytes` | `INT UNSIGNED` | YES | `NULL` | File size in bytes |
| `resume_uploaded_at` | `DATETIME` | YES | `NULL` | Timestamp of last upload |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | — |
| `updated_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` |

### 3.3 `revoked_tokens`
Stores revoked JWT `jti` values until expiration.

| Column | Type | Null | Default | Constraints / Indexes |
| :--- | :--- | :--- | :--- | :--- |
| `token_id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `jti` | `VARCHAR(64)` | NO | — | `UNIQUE KEY uq_revoked_tokens_jti` |
| `student_id` | `BIGINT UNSIGNED` | NO | — | `INDEX`, `FK -> students(student_id)` |
| `revoked_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | — |
| `expires_at` | `DATETIME` | NO | — | `INDEX` |

### 3.4 `dsa_problems`
Stores DSA problem tracking records per student.

| Column | Type | Null | Default | Constraints / Indexes |
| :--- | :--- | :--- | :--- | :--- |
| `problem_id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `student_id` | `BIGINT UNSIGNED` | NO | — | `INDEX`, `FK -> students(student_id)` |
| `title` | `VARCHAR(200)` | NO | — | — |
| `platform` | `ENUM(...)` | NO | — | `LeetCode`, `GeeksforGeeks`, `HackerRank`, `Codeforces`, `CodeChef`, `InterviewBit`, `Other` |
| `problem_url` | `VARCHAR(500)` | YES | `NULL` | — |
| `difficulty` | `ENUM(...)` | NO | — | `Easy`, `Medium`, `Hard`; `INDEX (student_id, difficulty)` |
| `topic` | `ENUM(...)` | NO | — | Supported DSA topics (Arrays, Strings, Linked Lists, Stacks, Queues, Trees, Binary Search Trees, Graphs, Dynamic Programming, Backtracking, Greedy, Sorting, Searching, Hashing, Two Pointers, Sliding Window, Heaps, etc.); `INDEX (student_id, topic)` |
| `solving_status` | `ENUM(...)` | NO | `'Solved'` | `Solved`, `Attempted`, `Revisit`, `Todo`; `INDEX (student_id, solving_status)` |
| `solving_date` | `DATE` | YES | `NULL` | `INDEX (student_id, solving_date)` |
| `notes` | `TEXT` | YES | `NULL` | — |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | — |
| `updated_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` |

### 3.5 `projects`
Stores student projects.

| Column | Type | Null | Default | Constraints / Indexes |
| :--- | :--- | :--- | :--- | :--- |
| `project_id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `student_id` | `BIGINT UNSIGNED` | NO | — | `INDEX`, `FK -> students(student_id)` |
| `title` | `VARCHAR(200)` | NO | — | — |
| `description` | `TEXT` | NO | — | — |
| `technologies_used` | `JSON` | NO | — | Array of technology strings |
| `github_url` | `VARCHAR(500)` | YES | `NULL` | — |
| `deployment_url` | `VARCHAR(500)` | YES | `NULL` | — |
| `project_status` | `ENUM(...)` | NO | `'In Progress'` | `Planned`, `In Progress`, `Completed`, `On Hold`; `INDEX (student_id, project_status)` |
| `start_date` | `DATE` | NO | — | `INDEX (student_id, start_date)` |
| `completion_date` | `DATE` | YES | `NULL` | `CHECK (completion_date IS NULL OR completion_date >= start_date)` |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | — |
| `updated_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` |

### 3.6 `technical_skills`
Stores student skills and proficiency levels.

| Column | Type | Null | Default | Constraints / Indexes |
| :--- | :--- | :--- | :--- | :--- |
| `skill_id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `student_id` | `BIGINT UNSIGNED` | NO | — | `FK -> students(student_id)` |
| `skill_name` | `VARCHAR(100)` | NO | — | `UNIQUE (student_id, skill_name)` |
| `skill_category` | `ENUM(...)` | NO | — | `INDEX (student_id, skill_category)` |
| `proficiency_level` | `ENUM(...)` | NO | — | `Beginner`, `Intermediate`, `Advanced`, `Expert`; `INDEX (student_id, proficiency_level)` |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | — |
| `updated_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` |

### 3.7 `project_skills`
Junction table for many-to-many links between `projects` and `technical_skills`.

| Column | Type | Null | Default | Constraints / Indexes |
| :--- | :--- | :--- | :--- | :--- |
| `project_id` | `BIGINT UNSIGNED` | NO | — | `PRIMARY KEY (project_id, skill_id)`, `FK -> projects(project_id)` |
| `skill_id` | `BIGINT UNSIGNED` | NO | — | `PRIMARY KEY (project_id, skill_id)`, `FK -> technical_skills(skill_id)` |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | — |

### 3.8 `mock_interviews`
Stores mock interview scores and feedback.

| Column | Type | Null | Default | Constraints / Indexes |
| :--- | :--- | :--- | :--- | :--- |
| `interview_id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `student_id` | `BIGINT UNSIGNED` | NO | — | `INDEX`, `FK -> students(student_id)` |
| `interview_date` | `DATE` | NO | — | `INDEX (student_id, interview_date)` |
| `company_name` | `VARCHAR(150)` | NO | — | — |
| `interview_type` | `ENUM(...)` | NO | — | `Technical`, `DSA & Coding`, `System Design`, `HR`, `Behavioral`, `Full Loop` |
| `technical_score` | `DECIMAL(4,2)` | NO | — | `CHECK (0.00..10.00)` |
| `problem_solving_score` | `DECIMAL(4,2)` | NO | — | `CHECK (0.00..10.00)` |
| `communication_score` | `DECIMAL(4,2)` | NO | — | `CHECK (0.00..10.00)` |
| `hr_score` | `DECIMAL(4,2)` | NO | — | `CHECK (0.00..10.00)` |
| `feedback` | `TEXT` | YES | `NULL` | — |
| `improvement_notes` | `TEXT` | YES | `NULL` | — |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | — |
| `updated_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` |

### 3.9 `aptitude_tests`
Stores aptitude test records. Accuracy is derived dynamically as `(correct_answers / total_questions) * 100`.

| Column | Type | Null | Default | Constraints / Indexes |
| :--- | :--- | :--- | :--- | :--- |
| `test_id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `student_id` | `BIGINT UNSIGNED` | NO | — | `INDEX`, `FK -> students(student_id)` |
| `test_date` | `DATE` | NO | — | `INDEX (student_id, test_date)` |
| `category` | `ENUM(...)` | NO | — | `Quantitative Aptitude`, `Logical Reasoning`, `Verbal Ability`, `Data Interpretation` |
| `total_questions` | `INT UNSIGNED` | NO | — | `CHECK (total_questions > 0)` |
| `correct_answers` | `INT UNSIGNED` | NO | — | `CHECK (correct_answers + incorrect_answers <= total_questions)` |
| `incorrect_answers` | `INT UNSIGNED` | NO | — | See check above |
| `score` | `DECIMAL(6,2)` | NO | — | `CHECK (score >= 0.00)` |
| `time_taken` | `INT UNSIGNED` | NO | — | Minutes; `CHECK (time_taken > 0)` |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | — |
| `updated_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` |

### 3.10 `goals`
Stores student goals across daily, weekly, and monthly horizons.

| Column | Type | Null | Default | Constraints / Indexes |
| :--- | :--- | :--- | :--- | :--- |
| `goal_id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `student_id` | `BIGINT UNSIGNED` | NO | — | `INDEX`, `FK -> students(student_id)` |
| `title` | `VARCHAR(200)` | NO | — | — |
| `description` | `TEXT` | YES | `NULL` | — |
| `goal_type` | `ENUM(...)` | NO | — | `Daily`, `Weekly`, `Monthly`; `INDEX (student_id, goal_type)` |
| `target_value` | `INT UNSIGNED` | NO | — | `CHECK (target_value > 0)` |
| `current_progress` | `INT UNSIGNED` | NO | `0` | Updated on progress logs |
| `start_date` | `DATE` | NO | — | — |
| `deadline` | `DATE` | NO | — | `CHECK (deadline >= start_date)`; `INDEX (student_id, deadline)` |
| `status` | `ENUM(...)` | NO | `'Not Started'` | `Not Started`, `In Progress`, `Completed`, `Missed` |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | — |
| `updated_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` |

### 3.11 `goal_progress_history`
Audit trail of progress entries logged against a goal.

| Column | Type | Null | Default | Constraints / Indexes |
| :--- | :--- | :--- | :--- | :--- |
| `progress_id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `goal_id` | `BIGINT UNSIGNED` | NO | — | `INDEX`, `FK -> goals(goal_id)` |
| `student_id` | `BIGINT UNSIGNED` | NO | — | `INDEX (student_id, logged_at)`, `FK -> students(student_id)` |
| `progress_increment` | `INT` | NO | — | Change applied to `current_progress` |
| `progress_value_after` | `INT UNSIGNED` | NO | — | Resulting `current_progress` |
| `notes` | `VARCHAR(500)` | YES | `NULL` | Optional progress note |
| `logged_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | — |

---

## 4. Analytics Derivation Policy
No duplicate analytics tables are stored. Dashboard and analytics metrics (`total_dsa_solved`, difficulty/topic breakdown, aptitude accuracy, mock interview averages, project completion rate, skill distribution, goal completion percentage, weekly/monthly trends, and placement readiness score) are computed dynamically from the normalized tables above.
