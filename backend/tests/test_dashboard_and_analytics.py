from datetime import date, timedelta


def _register_user(client, username="dash_u1", password="Password123"):
    resp = client.post(
        "/api/auth/register",
        json={"username": username, "password": password},
    )
    data = resp.get_json()["data"]
    return data["access_token"], data["user"]["student_id"]


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def _seed_full_student_data(client, token: str):
    today = date.today()

    # Profile setup
    assert (
        client.post(
            "/api/profile/setup",
            headers=_auth(token),
            json={
                "full_name": "Riya Patel",
                "email": "riya.patel@example.com",
                "phone": "+91-9876543210",
                "college_name": "ABC Institute",
                "degree": "B.Tech",
                "branch": "CSE",
                "graduation_year": 2027,
                "cgpa": 8.9,
                "target_role": "SDE",
                "preferred_language": "Python",
                "github_url": "https://github.com/riya",
            },
        ).status_code
        == 201
    )

    # DSA problems (2 Easy Solved, 1 Medium Solved, 1 Hard Attempted -> 3 solved, 4 points)
    dsa_items = [
        {
            "title": "Two Sum",
            "platform": "LeetCode",
            "difficulty": "Easy",
            "topic": "Arrays",
            "solving_status": "Solved",
            "solving_date": today.isoformat(),
        },
        {
            "title": "Valid Anagram",
            "platform": "LeetCode",
            "difficulty": "Easy",
            "topic": "Strings",
            "solving_status": "Solved",
            "solving_date": today.isoformat(),
        },
        {
            "title": "Number of Islands",
            "platform": "LeetCode",
            "difficulty": "Medium",
            "topic": "Graphs",
            "solving_status": "Solved",
            "solving_date": (today - timedelta(days=7)).isoformat(),
        },
        {
            "title": "Word Ladder",
            "platform": "LeetCode",
            "difficulty": "Hard",
            "topic": "Graphs",
            "solving_status": "Attempted",
            "solving_date": today.isoformat(),
        },
    ]
    for item in dsa_items:
        assert client.post("/api/dsa", headers=_auth(token), json=item).status_code == 201

    # Projects (2 Completed with links, 1 In Progress)
    proj_items = [
        {
            "title": "Placement Tracker",
            "description": "Full-stack placement preparation analytics app.",
            "technologies_used": ["React.js", "Flask", "MySQL"],
            "github_url": "https://github.com/riya/placement",
            "project_status": "Completed",
            "start_date": (today - timedelta(days=30)).isoformat(),
            "completion_date": today.isoformat(),
        },
        {
            "title": "URL Shortener",
            "description": "Redis backed URL shortener service.",
            "technologies_used": ["Python", "Redis"],
            "deployment_url": "https://short.example.com",
            "project_status": "Completed",
            "start_date": (today - timedelta(days=20)).isoformat(),
            "completion_date": (today - timedelta(days=3)).isoformat(),
        },
        {
            "title": "Distributed Cache",
            "description": "In-progress consistent hashing cache prototype.",
            "technologies_used": ["Python", "Docker"],
            "project_status": "In Progress",
            "start_date": (today - timedelta(days=10)).isoformat(),
        },
    ]
    for item in proj_items:
        assert (
            client.post("/api/projects", headers=_auth(token), json=item).status_code
            == 201
        )

    # Technical skills (4 skills across 3 categories)
    skill_items = [
        {
            "skill_name": "Python",
            "skill_category": "Programming Language",
            "proficiency_level": "Expert",
        },
        {
            "skill_name": "Flask",
            "skill_category": "Backend",
            "proficiency_level": "Advanced",
        },
        {
            "skill_name": "React.js",
            "skill_category": "Frontend",
            "proficiency_level": "Intermediate",
        },
        {
            "skill_name": "MySQL",
            "skill_category": "Database",
            "proficiency_level": "Advanced",
        },
    ]
    for item in skill_items:
        assert (
            client.post("/api/skills", headers=_auth(token), json=item).status_code == 201
        )

    # Mock interviews (2 records: overall 7.0 and 8.5 -> avg 7.75)
    int_items = [
        {
            "interview_date": (today - timedelta(days=7)).isoformat(),
            "company_name": "Alpha Corp",
            "interview_type": "Technical",
            "technical_score": 8.0,
            "problem_solving_score": 6.0,
            "communication_score": 7.0,
            "hr_score": 7.0,
        },
        {
            "interview_date": today.isoformat(),
            "company_name": "Beta Tech",
            "interview_type": "DSA & Coding",
            "technical_score": 9.0,
            "problem_solving_score": 7.0,
            "communication_score": 9.0,
            "hr_score": 9.0,
        },
    ]
    for item in int_items:
        assert (
            client.post("/api/interviews", headers=_auth(token), json=item).status_code
            == 201
        )

    # Aptitude tests (1 Quantitative 18/20 = 90%, 1 Logical 10/20 = 50% -> overall 28/40 = 70%)
    apt_items = [
        {
            "test_date": (today - timedelta(days=7)).isoformat(),
            "category": "Quantitative Aptitude",
            "total_questions": 20,
            "correct_answers": 18,
            "incorrect_answers": 2,
            "score": 18.0,
            "time_taken": 20,
        },
        {
            "test_date": today.isoformat(),
            "category": "Logical Reasoning",
            "total_questions": 20,
            "correct_answers": 10,
            "incorrect_answers": 10,
            "score": 10.0,
            "time_taken": 25,
        },
    ]
    for item in apt_items:
        assert (
            client.post("/api/aptitude", headers=_auth(token), json=item).status_code
            == 201
        )

    # Goals (1 Completed, 1 Overdue Not Started)
    g1 = (
        client.post(
            "/api/goals",
            headers=_auth(token),
            json={
                "title": "Finish Portfolio",
                "goal_type": "Weekly",
                "target_value": 5,
                "start_date": (today - timedelta(days=5)).isoformat(),
                "deadline": (today + timedelta(days=2)).isoformat(),
            },
        )
        .get_json()["data"]["goal_id"]
    )
    assert (
        client.post(
            f"/api/goals/{g1}/progress",
            headers=_auth(token),
            json={"progress_increment": 5, "notes": "Completed"},
        ).status_code
        == 200
    )
    assert (
        client.post(
            "/api/goals",
            headers=_auth(token),
            json={
                "title": "Overdue Graph Goal",
                "goal_type": "Daily",
                "target_value": 4,
                "start_date": (today - timedelta(days=5)).isoformat(),
                "deadline": (today - timedelta(days=1)).isoformat(),
            },
        ).status_code
        == 201
    )


def test_dashboard_and_analytics_require_jwt(client):
    endpoints = (
        "/api/dashboard",
        "/api/analytics/overview",
        "/api/analytics/trends",
        "/api/analytics/improvements",
        "/api/analytics/readiness",
    )
    for ep in endpoints:
        assert client.get(ep).status_code == 401
        assert (
            client.get(ep, headers={"Authorization": "Bearer invalid.jwt"}).status_code
            == 401
        )


def test_empty_student_dashboard_and_analytics_safe(client):
    token, _ = _register_user(client, "empty_dash_u")

    dash = client.get("/api/dashboard", headers=_auth(token))
    assert dash.status_code == 200
    d = dash.get_json()["data"]
    assert d["profile_completed"] is False
    assert d["welcome"]["student_name"] == "empty_dash_u"
    assert d["welcome"]["profile_completion_percentage"] == 0.0
    assert d["dsa_summary"] == {
        "total_problems": 0,
        "total_solved": 0,
        "easy_solved": 0,
        "medium_solved": 0,
        "hard_solved": 0,
    }
    assert d["projects_summary"] == {
        "total": 0,
        "completed": 0,
        "in_progress": 0,
        "completion_percentage": 0.0,
    }
    assert d["skills_count"] == 0
    assert d["aptitude_summary"] == {
        "total_tests": 0,
        "overall_accuracy_percentage": 0.0,
        "average_score": 0.0,
    }
    assert d["interviews_summary"] == {
        "total_interviews": 0,
        "average_overall_score": 0.0,
    }
    assert d["goals_summary"] == {
        "total_goals": 0,
        "active_goals": 0,
        "completed_goals": 0,
        "overdue_goals": 0,
        "average_completion_percentage": 0.0,
    }
    assert d["placement_readiness_score"] == 0.0

    # Overview, Trends, Improvements, Readiness on empty data
    ov = client.get("/api/analytics/overview", headers=_auth(token))
    assert ov.status_code == 200
    assert ov.get_json()["data"]["projects"]["technologies_used"] == []

    tr = client.get("/api/analytics/trends", headers=_auth(token))
    assert tr.status_code == 200
    tr_d = tr.get_json()["data"]
    assert tr_d["period"] == "weekly"
    assert len(tr_d["labels"]) == 8
    assert len(tr_d["dsa_solved"]) == 8

    imp = client.get("/api/analytics/improvements", headers=_auth(token))
    assert imp.status_code == 200
    imp_d = imp.get_json()["data"]
    assert imp_d["has_sufficient_data"] is False
    assert imp_d["recommendations"] == []

    rd = client.get("/api/analytics/readiness", headers=_auth(token))
    assert rd.status_code == 200
    assert rd.get_json()["data"]["placement_readiness_score"] == 0.0
    assert rd.get_json()["data"]["readiness_level"] == "Needs Foundation"


def test_populated_dashboard_overview_trends_improvements_and_readiness(client):
    token, _ = _register_user(client, "full_dash_u")
    _seed_full_student_data(client, token)

    # 1, 3, 4, 5, 6, 7, 8, 9, 10, 11. Dashboard summary
    dash = client.get("/api/dashboard", headers=_auth(token))
    assert dash.status_code == 200
    d = dash.get_json()["data"]
    assert d["profile_completed"] is True
    assert d["welcome"]["student_name"] == "Riya Patel"
    assert d["welcome"]["graduation_year"] == 2027
    assert d["welcome"]["department"] == "CSE"
    assert d["welcome"]["profile_completion_percentage"] > 80.0

    assert d["dsa_summary"]["total_problems"] == 4
    assert d["dsa_summary"]["total_solved"] == 3
    assert d["dsa_summary"]["easy_solved"] == 2
    assert d["dsa_summary"]["medium_solved"] == 1
    assert d["dsa_summary"]["hard_solved"] == 0

    assert d["projects_summary"]["total"] == 3
    assert d["projects_summary"]["completed"] == 2
    assert d["projects_summary"]["in_progress"] == 1
    assert d["projects_summary"]["completion_percentage"] == 66.67

    assert d["skills_count"] == 4
    assert d["aptitude_summary"]["total_tests"] == 2
    assert d["aptitude_summary"]["overall_accuracy_percentage"] == 70.0
    assert d["interviews_summary"]["total_interviews"] == 2
    assert d["interviews_summary"]["average_overall_score"] == 7.75
    assert d["goals_summary"]["total_goals"] == 2
    assert d["goals_summary"]["completed_goals"] == 1
    assert d["goals_summary"]["overdue_goals"] == 1
    assert d["goals_summary"]["average_completion_percentage"] == 50.0
    assert 0.0 <= d["placement_readiness_score"] <= 100.0
    assert d["placement_readiness_score"] > 0.0

    # 13. Analytics overview
    ov = client.get("/api/analytics/overview", headers=_auth(token))
    assert ov.status_code == 200
    ov_d = ov.get_json()["data"]
    assert ov_d["dsa"]["total_solved"] == 3
    assert ov_d["projects"]["completed_projects"] == 2
    assert len(ov_d["projects"]["technologies_used"]) >= 3
    assert ov_d["skills"]["total_skills"] == 4
    assert ov_d["mock_interviews"]["total_interviews"] == 2
    assert ov_d["aptitude"]["overall_accuracy_percentage"] == 70.0
    assert ov_d["goals"]["completed_goals"] == 1
    assert (
        ov_d["readiness"]["placement_readiness_score"]
        == d["placement_readiness_score"]
    )

    # 14. Trends (weekly + monthly + invalid params)
    tr_w = client.get("/api/analytics/trends?period=weekly&limit=4", headers=_auth(token))
    assert tr_w.status_code == 200
    tr_wd = tr_w.get_json()["data"]
    assert len(tr_wd["labels"]) == 4
    assert sum(p["solved_count"] for p in tr_wd["dsa_solved"]) == 3
    assert sum(p["completed_count"] for p in tr_wd["project_completion"]) == 2
    assert sum(p["progress_logs_count"] for p in tr_wd["goal_progress"]) == 1

    tr_m = client.get("/api/analytics/trends?period=monthly&limit=6", headers=_auth(token))
    assert tr_m.status_code == 200
    assert len(tr_m.get_json()["data"]["labels"]) == 6

    assert (
        client.get(
            "/api/analytics/trends?period=daily&limit=99", headers=_auth(token)
        ).status_code
        == 400
    )

    # 15. Improvements
    imp = client.get("/api/analytics/improvements", headers=_auth(token))
    assert imp.status_code == 200
    imp_d = imp.get_json()["data"]
    assert imp_d["has_sufficient_data"] is True
    assert any(t["topic"] == "Graphs" for t in imp_d["dsa_weak_topics"])
    assert imp_d["aptitude_weak_categories"][0]["category"] == "Logical Reasoning"
    assert (
        imp_d["interview_weak_dimensions"][0]["dimension"] == "problem_solving_score"
    )
    assert len(imp_d["overdue_or_behind_goals"]) == 1
    assert len(imp_d["incomplete_projects"]) == 1
    assert len(imp_d["recommendations"]) >= 4

    # 16. Readiness
    rd = client.get("/api/analytics/readiness", headers=_auth(token))
    assert rd.status_code == 200
    rd_d = rd.get_json()["data"]
    assert 0.0 <= rd_d["placement_readiness_score"] <= 100.0
    assert rd_d["weights"] == {
        "dsa": 30.0,
        "projects": 20.0,
        "skills": 15.0,
        "interviews": 15.0,
        "aptitude": 10.0,
        "goals": 10.0,
    }
    bd = rd_d["breakdown"]
    summed = round(
        bd["dsa_score"]
        + bd["projects_score"]
        + bd["skills_score"]
        + bd["interview_score"]
        + bd["aptitude_score"]
        + bd["goals_score"],
        2,
    )
    assert rd_d["placement_readiness_score"] == summed
    assert len(rd_d["categories"]) == 6
    assert len(rd_d["improvement_opportunities"]) >= 1


def test_cross_student_analytics_isolation_and_anti_inflation(client):
    tok_a, id_a = _register_user(client, "iso_student_a")
    tok_b, id_b = _register_user(client, "iso_student_b")

    _seed_full_student_data(client, tok_a)

    # Student B creates only incomplete/unsolved records (should NOT score high)
    today = date.today().isoformat()
    for idx in range(5):
        client.post(
            "/api/dsa",
            headers=_auth(tok_b),
            json={
                "title": f"Unsolved {idx}",
                "platform": "LeetCode",
                "difficulty": "Hard",
                "topic": "Graphs",
                "solving_status": "Todo",
            },
        )
        client.post(
            "/api/projects",
            headers=_auth(tok_b),
            json={
                "title": f"Planned Proj {idx}",
                "description": "Not started yet project description.",
                "technologies_used": ["Python"],
                "project_status": "Planned",
                "start_date": today,
            },
        )

    # 18. Student B's dashboard/analytics must remain isolated from Student A even if ?student_id=id_a is passed
    dash_b = client.get(f"/api/dashboard?student_id={id_a}", headers=_auth(tok_b))
    assert dash_b.status_code == 200
    b_data = dash_b.get_json()["data"]
    assert b_data["dsa_summary"]["total_solved"] == 0
    assert b_data["projects_summary"]["completed"] == 0
    assert b_data["placement_readiness_score"] == 0.0
    assert id_a != id_b
