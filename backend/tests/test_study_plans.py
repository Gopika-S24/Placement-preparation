import json
from unittest.mock import patch


def _register_and_login(client, username="student_sp", password="Password@123"):
    client.post(
        "/api/auth/register",
        json={"username": username, "password": password},
    )
    login_res = client.post(
        "/api/auth/login",
        json={"username": username, "password": password},
    )
    token = login_res.get_json()["data"]["access_token"]
    return {"Authorization": f"Bearer {token}"}


def _sample_weekly_json():
    return json.dumps(
        {
            "title": "Personalized 7-Day Sprint",
            "summary": "Focuses on DSA Medium problems and initiating Mock Interviews.",
            "module_status": [
                {"module": "DSA Tracker", "status": "Needs Focus", "note": "Practice consistently"},
                {"module": "Projects", "status": "Not Tracked", "note": "0 projects logged"},
                {"module": "Technical Skills", "status": "Not Tracked", "note": "0 skills logged"},
                {"module": "Mock Interviews", "status": "Not Tracked", "note": "0 interviews logged"},
                {"module": "Aptitude", "status": "Not Tracked", "note": "0 tests logged"},
                {"module": "Goals", "status": "Not Tracked", "note": "0 goals logged"},
            ],
            "days": [
                {
                    "day_number": i,
                    "focus_module": "DSA Tracker" if i % 2 else "Aptitude",
                    "topics": ["Arrays", "Hashing"] if i % 2 else ["Quantitative"],
                    "study_duration": "2 hours",
                    "daily_target": f"Complete day {i} target",
                    "expected_outcome": f"Stronger foundation on day {i}",
                    "activities": [
                        {
                            "title": f"Day {i} primary activity",
                            "module": "DSA Tracker",
                            "duration": "60 min",
                            "target": "2 problems",
                        },
                        {
                            "title": f"Day {i} secondary activity",
                            "module": "Goals",
                            "duration": "30 min",
                            "target": "Log progress",
                        },
                    ],
                }
                for i in range(1, 8)
            ],
            "weak_areas": [
                {
                    "area": "No Mock Interviews logged",
                    "module": "Mock Interviews",
                    "current_status": "0 mock interviews recorded",
                    "priority": "High",
                }
            ],
            "recommendations": [
                {
                    "module": "Mock Interviews",
                    "weak_area": "Untracked interview practice",
                    "why_needed": "No baseline scores exist yet.",
                    "recommended_topics": ["Behavioral STAR", "Technical explanation"],
                    "suggested_activities": ["Schedule 1 mock round this week"],
                    "priority": "High",
                }
            ],
        }
    )


def _sample_monthly_json():
    return json.dumps(
        {
            "title": "30-Day Placement Roadmap",
            "summary": "Structured 4-phase plan across all 6 modules.",
            "module_status": [
                {"module": "DSA Tracker", "status": "Needs Focus", "note": "Keep solving"},
            ],
            "phases": [
                {
                    "phase_number": p,
                    "title": f"Week {p}: Phase {p}",
                    "focus_summary": f"Focus for phase {p}",
                    "modules_covered": ["DSA Tracker", "Projects", "Goals"],
                    "weekly_milestone": f"Milestone {p}",
                    "measurable_target": f"Target {p}",
                    "activities": [
                        {
                            "title": f"Phase {p} activity 1",
                            "module": "DSA Tracker",
                            "day_range": "Days 1–3",
                            "target": "4 problems",
                        },
                        {
                            "title": f"Phase {p} activity 2",
                            "module": "Projects",
                            "day_range": "Days 4–7",
                            "target": "1 feature milestone",
                        },
                    ],
                }
                for p in range(1, 5)
            ],
            "weak_areas": [],
            "recommendations": [
                {
                    "module": "Projects",
                    "weak_area": "Portfolio depth",
                    "why_needed": "Build deployed projects with live URLs.",
                    "recommended_topics": ["REST APIs", "Testing"],
                    "suggested_activities": ["Deploy one full-stack project"],
                    "priority": "Medium",
                }
            ],
        }
    )


def test_study_plans_require_auth(client):
    assert client.get("/api/study-plans").status_code == 401
    assert client.post("/api/study-plans/generate", json={"duration_type": "weekly"}).status_code == 401


def test_generate_validation_and_missing_key(client, app):
    headers = _register_and_login(client, "val_user")

    bad_res = client.post(
        "/api/study-plans/generate",
        json={"duration_type": "yearly"},
        headers=headers,
    )
    assert bad_res.status_code == 400

    app.config["GEMINI_API_KEY"] = ""
    no_key_res = client.post(
        "/api/study-plans/generate",
        json={"duration_type": "weekly"},
        headers=headers,
    )
    assert no_key_res.status_code == 201
    fallback_plan = no_key_res.get_json()["data"]["plan"]
    assert fallback_plan["model_name"] == "cadence-rule-engine"
    assert len(fallback_plan["plan_data"]["days"]) == 7


def test_weekly_plan_lifecycle_and_user_isolation(client):
    headers_a = _register_and_login(client, "alice_sp")
    headers_b = _register_and_login(client, "bob_sp")

    with patch(
        "app.services.study_plan_service._call_gemini",
        return_value=(_sample_weekly_json(), "gemini-3.5-flash-lite"),
    ):
        gen_res = client.post(
            "/api/study-plans/generate",
            json={"duration_type": "weekly"},
            headers=headers_a,
        )

    assert gen_res.status_code == 201
    plan = gen_res.get_json()["data"]["plan"]
    assert plan["duration_type"] == "weekly"
    assert len(plan["plan_data"]["days"]) == 7
    assert plan["total_activities"] == 14
    assert plan["completed_count"] == 0
    assert plan["completion_percentage"] == 0.0
    plan_id = plan["plan_id"]

    # User A lists and fetches plan
    list_a = client.get("/api/study-plans?duration_type=weekly", headers=headers_a)
    assert list_a.status_code == 200
    assert list_a.get_json()["data"]["total"] == 1

    get_a = client.get(f"/api/study-plans/{plan_id}", headers=headers_a)
    assert get_a.status_code == 200

    # User B cannot access, modify, or delete User A's plan
    assert client.get("/api/study-plans", headers=headers_b).get_json()["data"]["total"] == 0
    assert client.get(f"/api/study-plans/{plan_id}", headers=headers_b).status_code == 404
    assert (
        client.patch(
            f"/api/study-plans/{plan_id}/activities",
            json={"activity_id": "d1-a1", "completed": True},
            headers=headers_b,
        ).status_code
        == 404
    )
    assert client.delete(f"/api/study-plans/{plan_id}", headers=headers_b).status_code == 404

    # Invalid activity_id rejected
    bad_act = client.patch(
        f"/api/study-plans/{plan_id}/activities",
        json={"activity_id": "nonexistent", "completed": True},
        headers=headers_a,
    )
    assert bad_act.status_code == 400

    # Toggle activity complete and verify progress math
    patch_res = client.patch(
        f"/api/study-plans/{plan_id}/activities",
        json={"activity_id": "d1-a1", "completed": True},
        headers=headers_a,
    )
    assert patch_res.status_code == 200
    updated = patch_res.get_json()["data"]["plan"]
    assert updated["completed_count"] == 1
    assert "d1-a1" in updated["completed_activities"]
    assert updated["completion_percentage"] == round((1 / 14) * 100, 1)

    # Toggle activity back to incomplete
    unpatch = client.patch(
        f"/api/study-plans/{plan_id}/activities",
        json={"activity_id": "d1-a1", "completed": False},
        headers=headers_a,
    )
    assert unpatch.status_code == 200
    assert unpatch.get_json()["data"]["plan"]["completed_count"] == 0

    # Delete plan
    del_res = client.delete(f"/api/study-plans/{plan_id}", headers=headers_a)
    assert del_res.status_code == 200
    assert client.get(f"/api/study-plans/{plan_id}", headers=headers_a).status_code == 404


def test_monthly_plan_generation(client):
    headers = _register_and_login(client, "monthly_user")

    with patch(
        "app.services.study_plan_service._call_gemini",
        return_value=(_sample_monthly_json(), "gemini-3.5-flash-lite"),
    ):
        res = client.post(
            "/api/study-plans/generate",
            json={"duration_type": "monthly"},
            headers=headers,
        )

    assert res.status_code == 201
    plan = res.get_json()["data"]["plan"]
    assert plan["duration_type"] == "monthly"
    assert len(plan["plan_data"]["phases"]) == 4
    assert plan["total_activities"] == 8
