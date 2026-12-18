# TASK: CREATE A COMMON DATABASE SCHEMA AND API CONTRACT

We are developing a **Placement Preparation & Progress Tracking Platform** using:

- Frontend: React.js, HTML, CSS, JavaScript
- Backend: Python Flask
- Database: MySQL
- API Communication: REST APIs using JSON
- Authentication: JWT
- HTTP Client: Axios

## IMPORTANT PROJECT REQUIREMENT

The frontend and backend are being developed independently by two different developers.

Therefore, we need a single, finalized technical specification that BOTH developers must strictly follow.

Your task is to design the complete MySQL database schema and REST API contract for this application.

DO NOT develop the frontend.
DO NOT develop the backend.
DO NOT perform frontend-backend integration.
DO NOT generate application source code.

Your responsibility is ONLY to prepare the common technical specification.

# PART 1: DATABASE SCHEMA DESIGN

Design a normalized relational MySQL database covering all application modules.

## 1. Student Authentication

Registration should initially require only:
- Username
- Password

After registration, the student can log in.

On the first login, the student should be prompted to complete their profile through a separate Profile Setup page.

Design appropriate tables and fields for:
- Student authentication credentials
- Student academic information
- Technical profile information
- LeetCode username
- GitHub profile URL
- Resume information

Keep authentication data separate from profile information where appropriate.

## 2. DSA Problem Tracker

Design tables to store:
- Problem ID
- Student ID
- Problem title
- Platform (LeetCode, GeeksforGeeks, HackerRank, etc.)
- Problem URL
- Difficulty (Easy, Medium, Hard)
- Topic (Arrays, Strings, Trees, Graphs, DP, etc.)
- Solving status
- Solving date
- Notes

Support multiple problems per student and topic-wise tracking.

## 3. Projects and Technical Skills

Projects should store:
- Project ID
- Student ID
- Project title
- Description
- Technologies used
- GitHub URL
- Deployment URL
- Project status
- Start date
- Completion date

Skills should store:
- Skill ID
- Student ID
- Skill name
- Skill category
- Proficiency level

## 4. Mock Interview Tracker

Store:
- Interview ID
- Student ID
- Interview date
- Company name
- Interview type
- Technical score
- Problem-solving score
- Communication score
- HR score
- Feedback
- Improvement notes

Define appropriate score constraints.

## 5. Aptitude Performance Tracker

Store:
- Test ID
- Student ID
- Test date
- Category
- Total questions
- Correct answers
- Incorrect answers
- Score
- Time taken

Categories:
- Quantitative Aptitude
- Logical Reasoning
- Verbal Ability
- Data Interpretation

Define how accuracy should be calculated.

## 6. Goal Management

Store:
- Goal ID
- Student ID
- Goal title
- Description
- Goal type (Daily, Weekly, Monthly)
- Target value
- Current progress
- Start date
- Deadline
- Status

Include a separate goal progress history table if necessary.

## 7. Analytics and Dashboard

Design the database to support:
- Total DSA problems solved
- Difficulty-wise problem distribution
- Topic-wise problem progress
- Aptitude accuracy
- Average mock interview scores
- Project completion statistics
- Skill distribution
- Goal completion percentages
- Weekly and monthly performance trends
- Placement readiness score

Prefer calculating analytics from actual database records instead of storing unnecessary duplicate statistics.

# PART 2: DATABASE RELATIONSHIPS

Define:
- Every table's primary key.
- Foreign keys.
- One-to-many and many-to-many relationships where applicable.
- Unique constraints.
- NOT NULL constraints.
- Default values.
- Appropriate indexes.
- Data types and validation constraints.

Provide a complete ER diagram using Mermaid syntax.

Also provide the complete MySQL CREATE TABLE scripts in dependency order.

# PART 3: REST API CONTRACT

Define the complete REST API specification for the following modules.

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me
- POST /api/auth/logout

### Student Profile
- GET /api/profile
- POST /api/profile/setup
- PUT /api/profile
- POST /api/profile/resume

### DSA Tracker
- POST /api/dsa
- GET /api/dsa
- GET /api/dsa/{id}
- PUT /api/dsa/{id}
- DELETE /api/dsa/{id}
- GET /api/dsa/analytics

### Projects
- POST /api/projects
- GET /api/projects
- GET /api/projects/{id}
- PUT /api/projects/{id}
- DELETE /api/projects/{id}

### Technical Skills
- POST /api/skills
- GET /api/skills
- PUT /api/skills/{id}
- DELETE /api/skills/{id}

### Mock Interviews
- POST /api/interviews
- GET /api/interviews
- GET /api/interviews/{id}
- PUT /api/interviews/{id}
- DELETE /api/interviews/{id}
- GET /api/interviews/analytics

### Aptitude
- POST /api/aptitude
- GET /api/aptitude
- GET /api/aptitude/{id}
- PUT /api/aptitude/{id}
- DELETE /api/aptitude/{id}
- GET /api/aptitude/analytics

### Goals
- POST /api/goals
- GET /api/goals
- GET /api/goals/{id}
- PUT /api/goals/{id}
- DELETE /api/goals/{id}
- POST /api/goals/{id}/progress

### Dashboard and Analytics
- GET /api/dashboard
- GET /api/analytics/overview
- GET /api/analytics/trends
- GET /api/analytics/improvements
- GET /api/analytics/readiness

You may suggest additional endpoints if necessary, but explain their purpose.

# PART 4: API CONTRACT DETAILS

For EVERY endpoint, specify:

1. Endpoint URL.
2. HTTP method.
3. Authentication requirement.
4. Required request headers.
5. Request body with exact JSON field names.
6. Field data types.
7. Required and optional fields.
8. Validation rules.
9. Expected successful response JSON.
10. Possible error response JSON.
11. HTTP status codes.

Use consistent JSON response structures throughout the application.

For example:

Success:
{
  "success": true,
  "message": "Problem added successfully",
  "data": {
    "problem_id": 101,
    "title": "Two Sum"
  }
}

Error:
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "difficulty": "Invalid difficulty value"
  }
}

These are illustrative formats. Define the final response structure consistently for every endpoint.

# PART 5: AUTHENTICATION CONTRACT

Define the complete JWT workflow.

Specify:
- Registration request and response.
- Login request and response.
- JWT access token response structure.
- Token expiration.
- Authorization header format.
- Protected endpoint requirements.
- First-login profile setup workflow.
- Unauthorized and expired token responses.

The frontend must never provide a student_id to determine whose data should be retrieved or modified.

The backend must identify the student using the authenticated JWT identity.

# PART 6: COMMON DATA STANDARDS

Establish consistent standards for both developers.

- Use snake_case for database columns and JSON API field names.
- Use consistent date formats (ISO 8601).
- Define all enum values explicitly.
- Use consistent null handling.
- Use consistent success and error response structures.
- Define pagination, sorting and filtering conventions.
- Define score ranges and percentage calculations.
- Define resource ownership and authorization rules.
- Define file upload constraints for resumes.
- Define CORS and environment configuration requirements.

# PART 7: FINAL DELIVERABLES

Generate these documents:

1. DATABASE_SCHEMA.md
   - Complete table definitions
   - Columns and data types
   - Primary and foreign keys
   - Constraints and indexes
   - ER diagram
   - Relationship explanations

2. DATABASE.sql
   - Complete executable MySQL schema creation script
   - Tables in correct dependency order
   - Foreign keys and constraints

3. API_CONTRACT.md
   - Every API endpoint
   - Request and response JSON
   - HTTP methods
   - Authentication requirements
   - Validation rules
   - Error responses

4. DATA_DICTIONARY.md
   - Explanation of every database field
   - Field types and allowed values

5. INTEGRATION_RULES.md
   - Naming conventions
   - Authentication workflow
   - API communication rules
   - Date and time formats
   - Data ownership rules
   - Common frontend-backend responsibilities

# FINAL INSTRUCTIONS

The specification must be detailed enough that two independent developers can develop their respective parts without making assumptions about database structures or API formats.

Avoid ambiguous field names, inconsistent endpoint naming and conflicting data types.

Ensure every frontend operation has a corresponding backend API wherever required.

Check that all API request and response fields map correctly to the proposed database schema.

Review the complete specification for inconsistencies before finalizing it.

Do not start application development.

The output must be the finalized common technical contract that both frontend and backend developers will follow without independently changing its structure.