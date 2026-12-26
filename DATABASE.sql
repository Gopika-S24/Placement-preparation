-- =============================================================================
-- Placement Preparation & Progress Tracking Platform
-- MySQL 8.0+ Database Schema Creation Script
-- =============================================================================

CREATE DATABASE IF NOT EXISTS placement_prep_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE placement_prep_db;

-- -----------------------------------------------------------------------------
-- 1. students: Authentication credentials and account state
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
    student_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_profile_completed BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (student_id),
    UNIQUE KEY uq_students_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. student_profiles: Academic, technical, coding handles, and resume metadata
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_profiles (
    profile_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    student_id BIGINT UNSIGNED NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NULL,
    college_name VARCHAR(180) NOT NULL,
    degree VARCHAR(100) NOT NULL,
    branch VARCHAR(100) NOT NULL,
    graduation_year SMALLINT UNSIGNED NOT NULL,
    cgpa DECIMAL(4,2) NULL,
    target_role VARCHAR(120) NULL,
    preferred_language VARCHAR(50) NULL,
    bio TEXT NULL,
    leetcode_username VARCHAR(80) NULL,
    github_url VARCHAR(255) NULL,
    linkedin_url VARCHAR(255) NULL,
    portfolio_url VARCHAR(255) NULL,
    resume_filename VARCHAR(255) NULL,
    resume_path VARCHAR(500) NULL,
    resume_mime_type VARCHAR(100) NULL,
    resume_size_bytes INT UNSIGNED NULL,
    resume_uploaded_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (profile_id),
    UNIQUE KEY uq_student_profiles_student_id (student_id),
    UNIQUE KEY uq_student_profiles_email (email),
    INDEX idx_student_profiles_graduation_year (graduation_year),
    CONSTRAINT fk_student_profiles_student
        FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT chk_student_profiles_cgpa
        CHECK (cgpa IS NULL OR (cgpa >= 0.00 AND cgpa <= 10.00)),
    CONSTRAINT chk_student_profiles_graduation_year
        CHECK (graduation_year >= 2000 AND graduation_year <= 2100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. revoked_tokens: JWT blocklist for logout invalidation
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS revoked_tokens (
    token_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    jti VARCHAR(64) NOT NULL,
    student_id BIGINT UNSIGNED NOT NULL,
    revoked_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL,
    PRIMARY KEY (token_id),
    UNIQUE KEY uq_revoked_tokens_jti (jti),
    INDEX idx_revoked_tokens_student_id (student_id),
    INDEX idx_revoked_tokens_expires_at (expires_at),
    CONSTRAINT fk_revoked_tokens_student
        FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. dsa_problems: DSA problem solving logs and topic-wise tracking
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS dsa_problems (
    problem_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    student_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    platform ENUM(
        'LeetCode',
        'GeeksforGeeks',
        'HackerRank',
        'Codeforces',
        'CodeChef',
        'InterviewBit',
        'Other'
    ) NOT NULL,
    problem_url VARCHAR(500) NULL,
    difficulty ENUM('Easy', 'Medium', 'Hard') NOT NULL,
    topic ENUM(
        'Arrays',
        'Strings',
        'Linked List',
        'Linked Lists',
        'Stacks',
        'Queues',
        'Stacks & Queues',
        'Trees',
        'Binary Search Trees',
        'Graphs',
        'Dynamic Programming',
        'Backtracking',
        'Recursion & Backtracking',
        'Greedy',
        'Binary Search',
        'Sliding Window',
        'Two Pointers',
        'Heaps',
        'Heap / Priority Queue',
        'Hashing',
        'Tries',
        'Bit Manipulation',
        'Math',
        'Sorting',
        'Searching',
        'Sorting & Searching',
        'Other'
    ) NOT NULL,
    solving_status ENUM('Solved', 'Attempted', 'Revisit', 'Todo') NOT NULL DEFAULT 'Solved',
    solving_date DATE NULL,
    notes TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (problem_id),
    INDEX idx_dsa_student_id (student_id),
    INDEX idx_dsa_student_difficulty (student_id, difficulty),
    INDEX idx_dsa_student_topic (student_id, topic),
    INDEX idx_dsa_student_status (student_id, solving_status),
    INDEX idx_dsa_student_solving_date (student_id, solving_date),
    CONSTRAINT fk_dsa_problems_student
        FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. projects: Student portfolio and academic/personal projects
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS projects (
    project_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    student_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    technologies_used JSON NOT NULL,
    github_url VARCHAR(500) NULL,
    deployment_url VARCHAR(500) NULL,
    project_status ENUM('Planned', 'In Progress', 'Completed', 'On Hold') NOT NULL DEFAULT 'In Progress',
    start_date DATE NOT NULL,
    completion_date DATE NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (project_id),
    INDEX idx_projects_student_id (student_id),
    INDEX idx_projects_student_status (student_id, project_status),
    INDEX idx_projects_student_start_date (student_id, start_date),
    CONSTRAINT fk_projects_student
        FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT chk_projects_dates
        CHECK (completion_date IS NULL OR completion_date >= start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. technical_skills: Student technical skills and proficiency levels
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS technical_skills (
    skill_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    student_id BIGINT UNSIGNED NOT NULL,
    skill_name VARCHAR(100) NOT NULL,
    skill_category ENUM(
        'Programming Language',
        'Programming Languages',
        'Frontend',
        'Frontend Development',
        'Backend',
        'Backend Development',
        'Database',
        'DevOps & Cloud',
        'Data Science & ML',
        'CS Fundamentals',
        'Tools & Platforms',
        'Tools and Platforms',
        'Other'
    ) NOT NULL,
    proficiency_level ENUM('Beginner', 'Intermediate', 'Advanced', 'Expert') NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (skill_id),
    UNIQUE KEY uq_student_skill_name (student_id, skill_name),
    INDEX idx_skills_student_category (student_id, skill_category),
    INDEX idx_skills_student_proficiency (student_id, proficiency_level),
    CONSTRAINT fk_technical_skills_student
        FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 7. project_skills: Many-to-many association between projects and skills
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS project_skills (
    project_id BIGINT UNSIGNED NOT NULL,
    skill_id BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (project_id, skill_id),
    INDEX idx_project_skills_skill_id (skill_id),
    CONSTRAINT fk_project_skills_project
        FOREIGN KEY (project_id) REFERENCES projects (project_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_project_skills_skill
        FOREIGN KEY (skill_id) REFERENCES technical_skills (skill_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 8. mock_interviews: Mock interview evaluations and scorecards
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS mock_interviews (
    interview_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    student_id BIGINT UNSIGNED NOT NULL,
    interview_date DATE NOT NULL,
    company_name VARCHAR(150) NOT NULL,
    interview_type ENUM(
        'Technical',
        'DSA & Coding',
        'System Design',
        'HR',
        'Behavioral',
        'Full Loop'
    ) NOT NULL,
    technical_score DECIMAL(4,2) NOT NULL,
    problem_solving_score DECIMAL(4,2) NOT NULL,
    communication_score DECIMAL(4,2) NOT NULL,
    hr_score DECIMAL(4,2) NOT NULL,
    feedback TEXT NULL,
    improvement_notes TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (interview_id),
    INDEX idx_interviews_student_id (student_id),
    INDEX idx_interviews_student_date (student_id, interview_date),
    INDEX idx_interviews_student_type (student_id, interview_type),
    CONSTRAINT fk_mock_interviews_student
        FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT chk_interviews_technical_score
        CHECK (technical_score >= 0.00 AND technical_score <= 10.00),
    CONSTRAINT chk_interviews_problem_solving_score
        CHECK (problem_solving_score >= 0.00 AND problem_solving_score <= 10.00),
    CONSTRAINT chk_interviews_communication_score
        CHECK (communication_score >= 0.00 AND communication_score <= 10.00),
    CONSTRAINT chk_interviews_hr_score
        CHECK (hr_score >= 0.00 AND hr_score <= 10.00)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 9. aptitude_tests: Aptitude test scores and question breakdown
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS aptitude_tests (
    test_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    student_id BIGINT UNSIGNED NOT NULL,
    test_date DATE NOT NULL,
    category ENUM(
        'Quantitative Aptitude',
        'Logical Reasoning',
        'Verbal Ability',
        'Data Interpretation'
    ) NOT NULL,
    total_questions INT UNSIGNED NOT NULL,
    correct_answers INT UNSIGNED NOT NULL,
    incorrect_answers INT UNSIGNED NOT NULL,
    score DECIMAL(6,2) NOT NULL,
    time_taken INT UNSIGNED NOT NULL COMMENT 'Duration in minutes',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (test_id),
    INDEX idx_aptitude_student_id (student_id),
    INDEX idx_aptitude_student_category (student_id, category),
    INDEX idx_aptitude_student_date (student_id, test_date),
    CONSTRAINT fk_aptitude_tests_student
        FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT chk_aptitude_total_questions
        CHECK (total_questions > 0),
    CONSTRAINT chk_aptitude_answer_counts
        CHECK (correct_answers + incorrect_answers <= total_questions),
    CONSTRAINT chk_aptitude_score
        CHECK (score >= 0.00),
    CONSTRAINT chk_aptitude_time_taken
        CHECK (time_taken > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 10. goals: Daily, weekly, and monthly placement preparation goals
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS goals (
    goal_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    student_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NULL,
    goal_type ENUM('Daily', 'Weekly', 'Monthly') NOT NULL,
    target_value INT UNSIGNED NOT NULL,
    current_progress INT UNSIGNED NOT NULL DEFAULT 0,
    start_date DATE NOT NULL,
    deadline DATE NOT NULL,
    status ENUM('Not Started', 'In Progress', 'Completed', 'Missed') NOT NULL DEFAULT 'Not Started',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (goal_id),
    INDEX idx_goals_student_id (student_id),
    INDEX idx_goals_student_type (student_id, goal_type),
    INDEX idx_goals_student_status (student_id, status),
    INDEX idx_goals_student_deadline (student_id, deadline),
    CONSTRAINT fk_goals_student
        FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT chk_goals_target_value
        CHECK (target_value > 0),
    CONSTRAINT chk_goals_dates
        CHECK (deadline >= start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 11. goal_progress_history: Audit log of incremental progress updates on goals
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS goal_progress_history (
    progress_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    goal_id BIGINT UNSIGNED NOT NULL,
    student_id BIGINT UNSIGNED NOT NULL,
    progress_increment INT NOT NULL,
    progress_value_after INT UNSIGNED NOT NULL,
    notes VARCHAR(500) NULL,
    logged_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (progress_id),
    INDEX idx_goal_progress_goal_id (goal_id),
    INDEX idx_goal_progress_student_logged (student_id, logged_at),
    CONSTRAINT fk_goal_progress_goal
        FOREIGN KEY (goal_id) REFERENCES goals (goal_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_goal_progress_student
        FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 12. dsa_weekly_targets: Weekly topic-wise DSA solving targets per student
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS dsa_weekly_targets (
    target_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    student_id BIGINT UNSIGNED NOT NULL,
    topic ENUM(
        'Arrays', 'Strings', 'Linked List', 'Linked Lists',
        'Stacks', 'Queues', 'Stacks & Queues', 'Trees',
        'Binary Search Trees', 'Graphs', 'Dynamic Programming',
        'Backtracking', 'Recursion & Backtracking', 'Greedy',
        'Binary Search', 'Sliding Window', 'Two Pointers',
        'Heaps', 'Heap / Priority Queue', 'Hashing', 'Tries',
        'Bit Manipulation', 'Math', 'Sorting', 'Searching',
        'Sorting & Searching', 'Other'
    ) NOT NULL,
    target_count INT UNSIGNED NOT NULL,
    week_start_date DATE NOT NULL,
    week_end_date DATE NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (target_id),
    UNIQUE KEY uq_dsa_weekly_target_student_topic_week (student_id, topic, week_start_date, week_end_date),
    INDEX idx_dsa_weekly_targets_student_week (student_id, week_start_date, week_end_date),
    CONSTRAINT fk_dsa_weekly_targets_student
        FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT chk_dsa_weekly_target_count
        CHECK (target_count > 0),
    CONSTRAINT chk_dsa_weekly_target_dates
        CHECK (week_end_date > week_start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Weekly AI-Generated Aptitude Challenge Tables
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS weekly_aptitude_challenges (
    challenge_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    week_key VARCHAR(16) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    week_start_date DATE NOT NULL,
    week_end_date DATE NOT NULL,
    total_questions INT UNSIGNED NOT NULL DEFAULT 20,
    marks_per_question INT UNSIGNED NOT NULL DEFAULT 5,
    total_marks INT UNSIGNED NOT NULL DEFAULT 100,
    time_limit_minutes INT UNSIGNED NOT NULL DEFAULT 30,
    categories JSON NOT NULL,
    generation_mode VARCHAR(50) NOT NULL DEFAULT 'curated_bank',
    ai_provider VARCHAR(50) NULL,
    status ENUM('published', 'draft') NOT NULL DEFAULT 'published',
    published_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (challenge_id),
    UNIQUE KEY uq_wac_week_key (week_key),
    INDEX idx_wac_dates (week_start_date, week_end_date),
    CONSTRAINT chk_wac_dates CHECK (week_end_date > week_start_date),
    CONSTRAINT chk_wac_total_questions CHECK (total_questions > 0),
    CONSTRAINT chk_wac_total_marks CHECK (total_marks > 0),
    CONSTRAINT chk_wac_time_limit CHECK (time_limit_minutes > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS weekly_aptitude_questions (
    question_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    challenge_id BIGINT UNSIGNED NOT NULL,
    question_order INT UNSIGNED NOT NULL,
    category ENUM('Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Data Interpretation') NOT NULL,
    difficulty ENUM('Easy', 'Medium', 'Hard') NOT NULL,
    question_text TEXT NOT NULL,
    question_hash VARCHAR(64) NOT NULL,
    option_a VARCHAR(500) NOT NULL,
    option_b VARCHAR(500) NOT NULL,
    option_c VARCHAR(500) NOT NULL,
    option_d VARCHAR(500) NOT NULL,
    correct_option ENUM('A', 'B', 'C', 'D') NOT NULL,
    explanation TEXT NOT NULL,
    marks INT UNSIGNED NOT NULL DEFAULT 5,
    source_name VARCHAR(160) NOT NULL DEFAULT 'Original Placement Aptitude Bank',
    source_url VARCHAR(500) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (question_id),
    UNIQUE KEY uq_waq_challenge_order (challenge_id, question_order),
    INDEX idx_waq_challenge_id (challenge_id),
    INDEX idx_waq_question_hash (question_hash),
    CONSTRAINT fk_waq_challenge
        FOREIGN KEY (challenge_id) REFERENCES weekly_aptitude_challenges (challenge_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS weekly_aptitude_attempts (
    attempt_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    challenge_id BIGINT UNSIGNED NOT NULL,
    student_id BIGINT UNSIGNED NOT NULL,
    status ENUM('in_progress', 'submitted', 'timed_out') NOT NULL DEFAULT 'in_progress',
    started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL,
    submitted_at DATETIME NULL,
    time_taken_seconds INT UNSIGNED NOT NULL DEFAULT 0,
    total_questions INT UNSIGNED NOT NULL DEFAULT 20,
    correct_answers INT UNSIGNED NOT NULL DEFAULT 0,
    incorrect_answers INT UNSIGNED NOT NULL DEFAULT 0,
    unattempted_questions INT UNSIGNED NOT NULL DEFAULT 0,
    score DECIMAL(6, 2) NOT NULL DEFAULT 0.00,
    max_score DECIMAL(6, 2) NOT NULL DEFAULT 100.00,
    accuracy_percentage DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    category_breakdown JSON NULL,
    difficulty_breakdown JSON NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (attempt_id),
    UNIQUE KEY uq_waa_challenge_student (challenge_id, student_id),
    INDEX idx_waa_challenge_id (challenge_id),
    INDEX idx_waa_student_id (student_id),
    CONSTRAINT fk_waa_challenge
        FOREIGN KEY (challenge_id) REFERENCES weekly_aptitude_challenges (challenge_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_waa_student
        FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS weekly_aptitude_answers (
    answer_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    attempt_id BIGINT UNSIGNED NOT NULL,
    question_id BIGINT UNSIGNED NOT NULL,
    selected_option ENUM('A', 'B', 'C', 'D') NULL,
    marked_for_review BOOLEAN NOT NULL DEFAULT FALSE,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    marks_awarded DECIMAL(6, 2) NOT NULL DEFAULT 0.00,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (answer_id),
    UNIQUE KEY uq_waans_attempt_question (attempt_id, question_id),
    INDEX idx_waans_attempt_id (attempt_id),
    INDEX idx_waans_question_id (question_id),
    CONSTRAINT fk_waans_attempt
        FOREIGN KEY (attempt_id) REFERENCES weekly_aptitude_attempts (attempt_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_waans_question
        FOREIGN KEY (question_id) REFERENCES weekly_aptitude_questions (question_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 13. study_plans: AI-generated personalized study plans & activity progress
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS study_plans (
    plan_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    student_id BIGINT UNSIGNED NOT NULL,
    duration_type ENUM('weekly', 'monthly') NOT NULL,
    title VARCHAR(200) NOT NULL,
    summary TEXT NOT NULL,
    model_name VARCHAR(100) NOT NULL,
    plan_data JSON NOT NULL,
    completed_activities JSON NOT NULL,
    total_activities INT UNSIGNED NOT NULL DEFAULT 0,
    completed_count INT UNSIGNED NOT NULL DEFAULT 0,
    completion_percentage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    weak_areas JSON NULL,
    recommendations JSON NULL,
    student_snapshot JSON NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (plan_id),
    INDEX idx_study_plans_student_id (student_id),
    INDEX idx_study_plans_student_created (student_id, created_at),
    CONSTRAINT fk_study_plans_student
        FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
