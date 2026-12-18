from datetime import date, timedelta


def _register_user(client, username="interview_u1", password="Password123"):
    resp = client.post(
        "/api/auth/register",
        json={"username": username, "password": password},
    )
    data = resp.get_json()["data"]
    return data["access_token"], data["user"]["student_id"]


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def _add_interview(client, token: str, **overrides):
    payload = {
        "interview_date": "2026-12-10",
        "company_name": "Acme Tech",
        "interview_type": "Technical",
        "technical_score": 8.0,
        "problem_solving_score": 7.5,
        "communication_score": 8.5,
        "hr_score": 8.0,
        "feedback": "Solid DSA fundamentals and clear explanations.",
        "improvement_notes": "Practice edge cases for tree recursion.",
    }
    payload.update(overrides)
    return client.post("/api/interviews", headers=_auth(token), json=payload)


def test_interviews_endpoints_require_valid_jwt(client):
    assert client.post("/api/interviews", json={}).status_code == 401
    assert client.get("/api/interviews").status_code == 401
    assert client.get("/api/interviews/1").status_code == 401
    assert client.put("/api/interviews/1", json={}).status_code == 401
    assert client.delete("/api/interviews/1").status_code == 401
    assert client.get("/api/interviews/analytics").status_code == 401

    bad_hdr = {"Authorization": "Bearer invalid.jwt.token"}
    assert client.get("/api/interviews", headers=bad_hdr).status_code == 401
    assert client.get("/api/interviews/analytics", headers=bad_hdr).status_code == 401


def test_add_interview_validation_and_score_computation(client):
    token, student_id = _register_user(client, "int_valid_user")

    # 1. Valid creation (spoofed overall_score and student_id must be ignored)
    ok = _add_interview(client, token, overall_score=10.0, student_id=99999)
    assert ok.status_code == 201
    body = ok.get_json()
    assert body["success"] is True
    data = body["data"]
    assert data["student_id"] == student_id
    assert data["company_name"] == "Acme Tech"
    assert data["interview_type"] == "Technical"
    assert data["overall_score"] == 8.0
    assert data["created_at"] is not None
    assert data["updated_at"] is not None

    # Boundary scores 0.0 and 10.0 accepted
    bounds = _add_interview(
        client,
        token,
        company_name="Boundary Corp",
        technical_score=0,
        problem_solving_score=10,
        communication_score=0.0,
        hr_score=10.0,
    )
    assert bounds.status_code == 201
    assert bounds.get_json()["data"]["overall_score"] == 5.0

    # 2. Missing required fields -> 400
    missing = client.post(
        "/api/interviews", headers=_auth(token), json={"company_name": "Only Name"}
    )
    assert missing.status_code == 400
    err = missing.get_json()["errors"]
    assert "interview_date" in err
    assert "interview_type" in err
    assert "technical_score" in err
    assert "problem_solving_score" in err
    assert "communication_score" in err
    assert "hr_score" in err

    # 3. Invalid score value types (string, null, bool) -> 400
    bad_str = _add_interview(client, token, technical_score="eight")
    assert bad_str.status_code == 400
    assert "technical_score" in bad_str.get_json()["errors"]

    bad_null = _add_interview(client, token, problem_solving_score=None)
    assert bad_null.status_code == 400
    assert "problem_solving_score" in bad_null.get_json()["errors"]

    bad_bool = _add_interview(client, token, communication_score=True)
    assert bad_bool.status_code == 400
    assert "communication_score" in bad_bool.get_json()["errors"]

    # 4. Out-of-range score values -> 400
    bad_high = _add_interview(client, token, technical_score=10.5)
    assert bad_high.status_code == 400
    assert "technical_score" in bad_high.get_json()["errors"]

    bad_low = _add_interview(client, token, hr_score=-0.5)
    assert bad_low.status_code == 400
    assert "hr_score" in bad_low.get_json()["errors"]

    # 5. Invalid interview_type -> 400
    bad_type = _add_interview(client, token, interview_type="Group Discussion")
    assert bad_type.status_code == 400
    assert "interview_type" in bad_type.get_json()["errors"]

    # Invalid date & short company_name -> 400
    bad_date = _add_interview(client, token, interview_date="18-12-2026")
    assert bad_date.status_code == 400
    assert "interview_date" in bad_date.get_json()["errors"]

    bad_company = _add_interview(client, token, company_name="X")
    assert bad_company.status_code == 400
    assert "company_name" in bad_company.get_json()["errors"]


def test_interview_crud_ownership_403_and_404(client):
    token_a, id_a = _register_user(client, "int_owner_a")
    token_b, id_b = _register_user(client, "int_other_b")

    created = _add_interview(client, token_a, student_id=id_b)
    assert created.status_code == 201
    interview = created.get_json()["data"]
    assert interview["student_id"] == id_a
    iid = interview["interview_id"]

    # Non-existent ID -> 404
    assert client.get("/api/interviews/99999", headers=_auth(token_a)).status_code == 404
    assert (
        client.put(
            "/api/interviews/99999",
            headers=_auth(token_a),
            json={"company_name": "Updated"},
        ).status_code
        == 404
    )
    assert (
        client.delete("/api/interviews/99999", headers=_auth(token_a)).status_code == 404
    )

    # 16. Cross-student access to existing record -> 403 Forbidden
    assert client.get(f"/api/interviews/{iid}", headers=_auth(token_b)).status_code == 403
    assert (
        client.put(
            f"/api/interviews/{iid}",
            headers=_auth(token_b),
            json={"company_name": "Hijacked"},
        ).status_code
        == 403
    )
    assert (
        client.delete(f"/api/interviews/{iid}", headers=_auth(token_b)).status_code == 403
    )

    assert (
        client.get("/api/interviews", headers=_auth(token_b)).get_json()["meta"][
            "total_items"
        ]
        == 0
    )

    # 7. View one interview
    fetched = client.get(f"/api/interviews/{iid}", headers=_auth(token_a))
    assert fetched.status_code == 200
    assert fetched.get_json()["data"]["interview_id"] == iid

    # Empty PUT -> 400
    empty_put = client.put(f"/api/interviews/{iid}", headers=_auth(token_a), json={})
    assert empty_put.status_code == 400

    # 8 & 9. Update interview scores & verify overall_score recalculation (ignoring spoofed overall_score)
    updated = client.put(
        f"/api/interviews/{iid}",
        headers=_auth(token_a),
        json={
            "interview_type": "Full Loop",
            "technical_score": 9.0,
            "problem_solving_score": 9.0,
            "communication_score": 9.0,
            "hr_score": 9.0,
            "overall_score": 2.0,
            "feedback": "Strong loop performance.",
        },
    )
    assert updated.status_code == 200
    upd_data = updated.get_json()["data"]
    assert upd_data["interview_type"] == "Full Loop"
    assert upd_data["overall_score"] == 9.0

    # 10. Delete interview
    deleted = client.delete(f"/api/interviews/{iid}", headers=_auth(token_a))
    assert deleted.status_code == 200
    assert client.get(f"/api/interviews/{iid}", headers=_auth(token_a)).status_code == 404


def test_interview_list_filter_sort_date_range_and_pagination(client):
    token, _ = _register_user(client, "int_filter_user")

    samples = [
        {
            "interview_date": "2026-12-01",
            "company_name": "Alpha Systems",
            "interview_type": "Technical",
            "technical_score": 7.0,
            "problem_solving_score": 7.0,
            "communication_score": 8.0,
            "hr_score": 8.0,
        },
        {
            "interview_date": "2026-12-05",
            "company_name": "Beta Cloud",
            "interview_type": "System Design",
            "technical_score": 8.0,
            "problem_solving_score": 8.0,
            "communication_score": 8.0,
            "hr_score": 8.0,
        },
        {
            "interview_date": "2026-12-10",
            "company_name": "Alpha Labs",
            "interview_type": "DSA & Coding",
            "technical_score": 9.0,
            "problem_solving_score": 9.0,
            "communication_score": 8.0,
            "hr_score": 8.0,
        },
        {
            "interview_date": "2026-12-15",
            "company_name": "Gamma Corp",
            "interview_type": "Technical",
            "technical_score": 8.5,
            "problem_solving_score": 8.5,
            "communication_score": 9.0,
            "hr_score": 9.0,
        },
    ]
    for item in samples:
        assert _add_interview(client, token, **item).status_code == 201

    # 6. View all interviews (default sort interview_date desc)
    all_resp = client.get("/api/interviews", headers=_auth(token))
    assert all_resp.status_code == 200
    all_json = all_resp.get_json()
    assert all_json["meta"]["total_items"] == 4
    assert all_json["data"][0]["company_name"] == "Gamma Corp"

    # 11. Filter by interview_type
    tech_resp = client.get(
        "/api/interviews?interview_type=Technical", headers=_auth(token)
    )
    assert tech_resp.status_code == 200
    assert tech_resp.get_json()["meta"]["total_items"] == 2

    # 12. Filter by company_name (and company alias)
    alpha_resp = client.get("/api/interviews?company_name=alpha", headers=_auth(token))
    assert alpha_resp.status_code == 200
    assert alpha_resp.get_json()["meta"]["total_items"] == 2

    beta_resp = client.get("/api/interviews?company=Beta", headers=_auth(token))
    assert beta_resp.status_code == 200
    assert beta_resp.get_json()["meta"]["total_items"] == 1

    # Filter by date range
    range_resp = client.get(
        "/api/interviews?start_date=2026-12-05&end_date=2026-12-10",
        headers=_auth(token),
    )
    assert range_resp.status_code == 200
    assert range_resp.get_json()["meta"]["total_items"] == 2

    bad_range = client.get(
        "/api/interviews?start_date=2026-12-15&end_date=2026-12-01",
        headers=_auth(token),
    )
    assert bad_range.status_code == 400

    # Sort asc
    asc_resp = client.get(
        "/api/interviews?sort_by=interview_date&sort_order=asc", headers=_auth(token)
    )
    assert asc_resp.status_code == 200
    assert asc_resp.get_json()["data"][0]["company_name"] == "Alpha Systems"

    # 13. Pagination
    p1 = client.get("/api/interviews?page=1&per_page=2", headers=_auth(token))
    p2 = client.get("/api/interviews?page=2&per_page=2", headers=_auth(token))
    assert len(p1.get_json()["data"]) == 2
    assert len(p2.get_json()["data"]) == 2
    assert p1.get_json()["meta"]["total_pages"] == 2
    assert p1.get_json()["meta"]["has_next"] is True
    assert p2.get_json()["meta"]["has_prev"] is True

    bad_q = client.get("/api/interviews?page=0&sort_by=unknown", headers=_auth(token))
    assert bad_q.status_code == 400


def test_interview_analytics_empty_and_populated(client):
    token, _ = _register_user(client, "int_analytics_user")

    # 14a. Empty dataset -> zeroed analytics without error
    empty_resp = client.get("/api/interviews/analytics", headers=_auth(token))
    assert empty_resp.status_code == 200
    empty_data = empty_resp.get_json()["data"]
    assert empty_data["total_interviews"] == 0
    assert empty_data["average_scores"] == {
        "technical_score": 0.0,
        "problem_solving_score": 0.0,
        "communication_score": 0.0,
        "hr_score": 0.0,
        "overall_score": 0.0,
    }
    assert empty_data["highest_overall_score"] == 0.0
    assert empty_data["by_company"] == []
    assert empty_data["by_type"] == []
    assert empty_data["recent_trend"] == []
    assert empty_data["recent_interviews"] == []
    assert empty_data["areas_requiring_improvement"] == {
        "weakest_dimension": None,
        "weakest_average_score": 0.0,
        "low_scoring_dimensions": [],
        "recent_improvement_notes": [],
    }

    # 14b. Populated records
    base_day = date(2026, 12, 10)
    records = [
        {
            "interview_date": base_day.isoformat(),
            "company_name": "Acme Tech",
            "interview_type": "Technical",
            "technical_score": 6.0,
            "problem_solving_score": 6.0,
            "communication_score": 7.0,
            "hr_score": 8.0,
            "improvement_notes": "Review dynamic programming state transitions.",
        },
        {
            "interview_date": (base_day + timedelta(days=3)).isoformat(),
            "company_name": "Acme Tech",
            "interview_type": "Technical",
            "technical_score": 9.0,
            "problem_solving_score": 6.5,
            "communication_score": 9.0,
            "hr_score": 8.0,
            "improvement_notes": "Work on dry-running edge cases faster.",
        },
        {
            "interview_date": (base_day + timedelta(days=7)).isoformat(),
            "company_name": "Beta Cloud",
            "interview_type": "HR",
            "technical_score": 8.0,
            "problem_solving_score": 7.0,
            "communication_score": 8.5,
            "hr_score": 9.5,
            "improvement_notes": None,
        },
    ]
    for rec in records:
        assert _add_interview(client, token, **rec).status_code == 201

    resp = client.get("/api/interviews/analytics", headers=_auth(token))
    assert resp.status_code == 200
    data = resp.get_json()["data"]
    assert data["total_interviews"] == 3
    assert data["average_scores"] == {
        "technical_score": 7.67,
        "problem_solving_score": 6.5,
        "communication_score": 8.17,
        "hr_score": 8.5,
        "overall_score": 7.71,
    }
    assert data["highest_overall_score"] == 8.25
    assert data["by_company"] == [
        {"company_name": "Acme Tech", "count": 2, "average_overall_score": 7.44},
        {"company_name": "Beta Cloud", "count": 1, "average_overall_score": 8.25},
    ]
    assert data["by_type"] == [
        {"interview_type": "Technical", "count": 2, "average_overall_score": 7.44},
        {"interview_type": "HR", "count": 1, "average_overall_score": 8.25},
    ]
    assert data["recent_trend"] == [
        {"interview_date": "2026-12-10", "overall_score": 6.75},
        {"interview_date": "2026-12-13", "overall_score": 8.12},
        {"interview_date": "2026-12-17", "overall_score": 8.25},
    ]
    assert len(data["recent_interviews"]) == 3
    assert data["recent_interviews"][0]["company_name"] == "Beta Cloud"

    areas = data["areas_requiring_improvement"]
    assert areas["weakest_dimension"] == "problem_solving_score"
    assert areas["weakest_average_score"] == 6.5
    assert areas["low_scoring_dimensions"] == [
        {
            "dimension": "problem_solving_score",
            "label": "Problem Solving",
            "average_score": 6.5,
        }
    ]
    assert len(areas["recent_improvement_notes"]) == 2
    assert (
        areas["recent_improvement_notes"][0]["improvement_notes"]
        == "Work on dry-running edge cases faster."
    )
