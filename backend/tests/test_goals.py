from datetime import date, timedelta


def _register_user(client, username="goal_u1", password="Password123"):
    resp = client.post(
        "/api/auth/register",
        json={"username": username, "password": password},
    )
    data = resp.get_json()["data"]
    return data["access_token"], data["user"]["student_id"]


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def _add_goal(client, token: str, **overrides):
    today = date.today()
    payload = {
        "title": "Solve 20 Graph Problems",
        "description": "Focus on BFS, DFS, Dijkstra, and topological sort.",
        "goal_type": "Weekly",
        "target_value": 20,
        "start_date": today.isoformat(),
        "deadline": (today + timedelta(days=7)).isoformat(),
    }
    payload.update(overrides)
    return client.post("/api/goals", headers=_auth(token), json=payload)


def test_goals_endpoints_require_jwt(client):
    assert client.post("/api/goals", json={}).status_code == 401
    assert client.get("/api/goals").status_code == 401
    assert client.get("/api/goals/1").status_code == 401
    assert client.put("/api/goals/1", json={}).status_code == 401
    assert client.post("/api/goals/1/progress", json={}).status_code == 401
    assert client.delete("/api/goals/1").status_code == 401
    assert client.get("/api/goals/analytics").status_code == 401

    bad_hdr = {"Authorization": "Bearer invalid.jwt.token"}
    assert client.get("/api/goals", headers=bad_hdr).status_code == 401
    assert client.get("/api/goals/analytics", headers=bad_hdr).status_code == 401


def test_create_goal_validation(client):
    token, student_id = _register_user(client, "goal_valid_u")

    # 1. Valid goal (spoofed student_id and completion_percentage ignored)
    ok = _add_goal(client, token, student_id=99999, completion_percentage=99.0)
    assert ok.status_code == 201
    data = ok.get_json()["data"]
    assert data["student_id"] == student_id
    assert data["current_progress"] == 0
    assert data["completion_percentage"] == 0.0
    assert data["status"] == "Not Started"

    # 2. Missing required fields -> 400
    missing = client.post("/api/goals", headers=_auth(token), json={"title": "Only Title"})
    assert missing.status_code == 400
    err = missing.get_json()["errors"]
    assert "goal_type" in err
    assert "target_value" in err
    assert "start_date" in err
    assert "deadline" in err

    # 3. Invalid status -> 400
    bad_status = _add_goal(client, token, status="Archived")
    assert bad_status.status_code == 400
    assert "status" in bad_status.get_json()["errors"]

    # 4. Invalid goal_type -> 400
    bad_type = _add_goal(client, token, goal_type="Yearly")
    assert bad_type.status_code == 400
    assert "goal_type" in bad_type.get_json()["errors"]

    # 5. Invalid target values & negative current_progress -> 400
    for bad_target in (0, -5, "twenty", True):
        resp = _add_goal(client, token, target_value=bad_target)
        assert resp.status_code == 400
        assert "target_value" in resp.get_json()["errors"]

    neg_prog = _add_goal(client, token, current_progress=-1)
    assert neg_prog.status_code == 400
    assert "current_progress" in neg_prog.get_json()["errors"]

    # 6. Invalid deadline (before start_date & malformed) -> 400
    today = date.today()
    bad_dl = _add_goal(
        client,
        token,
        start_date=today.isoformat(),
        deadline=(today - timedelta(days=1)).isoformat(),
    )
    assert bad_dl.status_code == 400
    assert "deadline" in bad_dl.get_json()["errors"]

    malformed_dl = _add_goal(client, token, deadline="31-12-2026")
    assert malformed_dl.status_code == 400
    assert "deadline" in malformed_dl.get_json()["errors"]


def test_goal_crud_progress_history_cap_and_ownership(client):
    tok_a, id_a = _register_user(client, "goal_owner_a")
    tok_b, id_b = _register_user(client, "goal_other_b")

    created = _add_goal(client, tok_a, student_id=id_b, target_value=10)
    assert created.status_code == 201
    goal = created.get_json()["data"]
    assert goal["student_id"] == id_a
    gid = goal["goal_id"]

    # Non-existent ID -> 404
    assert client.get("/api/goals/99999", headers=_auth(tok_a)).status_code == 404
    assert (
        client.put("/api/goals/99999", headers=_auth(tok_a), json={"title": "X2"})
        .status_code
        == 404
    )
    assert (
        client.post(
            "/api/goals/99999/progress",
            headers=_auth(tok_a),
            json={"progress_increment": 1},
        ).status_code
        == 404
    )
    assert client.delete("/api/goals/99999", headers=_auth(tok_a)).status_code == 404

    # 19. Cross-student access -> 403 Forbidden
    assert client.get(f"/api/goals/{gid}", headers=_auth(tok_b)).status_code == 403
    assert (
        client.put(f"/api/goals/{gid}", headers=_auth(tok_b), json={"title": "Hijacked"})
        .status_code
        == 403
    )
    assert (
        client.post(
            f"/api/goals/{gid}/progress",
            headers=_auth(tok_b),
            json={"progress_increment": 2},
        ).status_code
        == 403
    )
    assert client.delete(f"/api/goals/{gid}", headers=_auth(tok_b)).status_code == 403

    # 10, 11, 12. Update progress -> completion percentage & automatic status updates
    p1 = client.post(
        f"/api/goals/{gid}/progress",
        headers=_auth(tok_a),
        json={"progress_increment": 6, "notes": "Completed BFS & DFS"},
    )
    assert p1.status_code == 200
    p1_data = p1.get_json()["data"]
    assert p1_data["goal"]["current_progress"] == 6
    assert p1_data["goal"]["completion_percentage"] == 60.0
    assert p1_data["goal"]["status"] == "In Progress"
    assert p1_data["progress_entry"]["progress_value_after"] == 6

    # Invalid progress updates (0, bool, resulting < 0) -> 400
    assert (
        client.post(
            f"/api/goals/{gid}/progress",
            headers=_auth(tok_a),
            json={"progress_increment": 0},
        ).status_code
        == 400
    )
    assert (
        client.post(
            f"/api/goals/{gid}/progress",
            headers=_auth(tok_a),
            json={"progress_increment": True},
        ).status_code
        == 400
    )
    assert (
        client.post(
            f"/api/goals/{gid}/progress",
            headers=_auth(tok_a),
            json={"progress_increment": -10},
        ).status_code
        == 400
    )

    # 13. Progress exceeding target -> status Completed, completion_percentage capped at 100.0
    p2 = client.post(
        f"/api/goals/{gid}/progress",
        headers=_auth(tok_a),
        json={"progress_increment": 7, "notes": "Solved extra bonus problems"},
    )
    assert p2.status_code == 200
    p2_data = p2.get_json()["data"]
    assert p2_data["goal"]["current_progress"] == 13
    assert p2_data["goal"]["completion_percentage"] == 100.0
    assert p2_data["goal"]["status"] == "Completed"

    # 8. View individual goal -> includes progress_history newest first
    fetched = client.get(f"/api/goals/{gid}", headers=_auth(tok_a))
    assert fetched.status_code == 200
    hist = fetched.get_json()["data"]["progress_history"]
    assert len(hist) == 2
    assert hist[0]["progress_increment"] == 7
    assert hist[1]["progress_increment"] == 6

    # 9. Update goal target_value > current_progress -> recalculates % and syncs status
    upd = client.put(
        f"/api/goals/{gid}",
        headers=_auth(tok_a),
        json={"title": "Solve 20 Graph Problems v2", "target_value": 20},
    )
    assert upd.status_code == 200
    upd_data = upd.get_json()["data"]
    assert upd_data["completion_percentage"] == 65.0
    assert upd_data["status"] == "In Progress"

    # Invalid update deadline < start_date -> 400
    bad_upd = client.put(
        f"/api/goals/{gid}",
        headers=_auth(tok_a),
        json={"deadline": (date.today() - timedelta(days=2)).isoformat()},
    )
    assert bad_upd.status_code == 400

    # 14. Delete goal
    deleted = client.delete(f"/api/goals/{gid}", headers=_auth(tok_a))
    assert deleted.status_code == 200
    assert client.get(f"/api/goals/{gid}", headers=_auth(tok_a)).status_code == 404


def test_goal_list_filter_search_sort_and_pagination(client):
    token, _ = _register_user(client, "goal_filter_u")
    today = date.today()

    samples = [
        {
            "title": "Daily Array Warmup",
            "goal_type": "Daily",
            "target_value": 3,
            "current_progress": 3,
            "start_date": today.isoformat(),
            "deadline": today.isoformat(),
        },
        {
            "title": "Weekly DP Sprint",
            "goal_type": "Weekly",
            "target_value": 10,
            "current_progress": 4,
            "start_date": today.isoformat(),
            "deadline": (today + timedelta(days=5)).isoformat(),
        },
        {
            "title": "Monthly System Design",
            "goal_type": "Monthly",
            "target_value": 5,
            "current_progress": 0,
            "start_date": today.isoformat(),
            "deadline": (today + timedelta(days=20)).isoformat(),
        },
        {
            "title": "Weekly Mock Interviews",
            "goal_type": "Weekly",
            "target_value": 4,
            "current_progress": 0,
            "start_date": (today - timedelta(days=10)).isoformat(),
            "deadline": (today - timedelta(days=2)).isoformat(),
            "status": "Missed",
        },
    ]
    for item in samples:
        assert _add_goal(client, token, **item).status_code == 201

    # 7. View all goals
    all_resp = client.get("/api/goals", headers=_auth(token))
    assert all_resp.status_code == 200
    assert all_resp.get_json()["meta"]["total_items"] == 4

    # 15. Filters: goal_type, status, search, deadline
    by_type = client.get("/api/goals?goal_type=Weekly", headers=_auth(token))
    assert by_type.status_code == 200
    assert by_type.get_json()["meta"]["total_items"] == 2

    by_status = client.get("/api/goals?status=Completed", headers=_auth(token))
    assert by_status.status_code == 200
    assert by_status.get_json()["meta"]["total_items"] == 1

    by_search = client.get("/api/goals?search=DP", headers=_auth(token))
    assert by_search.status_code == 200
    assert [g["title"] for g in by_search.get_json()["data"]] == ["Weekly DP Sprint"]

    by_dl = client.get(f"/api/goals?deadline={today.isoformat()}", headers=_auth(token))
    assert by_dl.status_code == 200
    assert by_dl.get_json()["meta"]["total_items"] == 1

    # 16. Pagination
    p1 = client.get("/api/goals?page=1&per_page=2", headers=_auth(token))
    p2 = client.get("/api/goals?page=2&per_page=2", headers=_auth(token))
    assert len(p1.get_json()["data"]) == 2
    assert len(p2.get_json()["data"]) == 2
    assert p1.get_json()["meta"]["total_pages"] == 2
    assert p1.get_json()["meta"]["has_next"] is True
    assert p2.get_json()["meta"]["has_prev"] is True


def test_goal_analytics_empty_and_populated(client):
    token, _ = _register_user(client, "goal_analytics_u")

    # 17a. Empty dataset
    empty_resp = client.get("/api/goals/analytics", headers=_auth(token))
    assert empty_resp.status_code == 200
    empty_data = empty_resp.get_json()["data"]
    assert empty_data["total_goals"] == 0
    assert empty_data["completed_goals"] == 0
    assert empty_data["overdue_goals"] == 0
    assert empty_data["overall_completion_percentage"] == 0.0
    assert len(empty_data["completion_trends"]) == 8
    assert empty_data["upcoming_deadlines"] == []
    assert empty_data["recent_progress_updates"] == []

    # 17b. Populate goals & log progress
    today = date.today()
    g1 = _add_goal(
        client,
        token,
        title="Daily Coding",
        goal_type="Daily",
        target_value=4,
        start_date=today.isoformat(),
        deadline=today.isoformat(),
    ).get_json()["data"]["goal_id"]

    g2 = _add_goal(
        client,
        token,
        title="Weekly Aptitude",
        goal_type="Weekly",
        target_value=10,
        start_date=today.isoformat(),
        deadline=(today + timedelta(days=6)).isoformat(),
    ).get_json()["data"]["goal_id"]

    _add_goal(
        client,
        token,
        title="Past Overdue Goal",
        goal_type="Monthly",
        target_value=5,
        start_date=(today - timedelta(days=15)).isoformat(),
        deadline=(today - timedelta(days=1)).isoformat(),
    )

    assert (
        client.post(
            f"/api/goals/{g1}/progress",
            headers=_auth(token),
            json={"progress_increment": 4, "notes": "Done for today"},
        ).status_code
        == 200
    )
    assert (
        client.post(
            f"/api/goals/{g2}/progress",
            headers=_auth(token),
            json={"progress_increment": 5, "notes": "Halfway there"},
        ).status_code
        == 200
    )

    resp = client.get("/api/goals/analytics", headers=_auth(token))
    assert resp.status_code == 200
    data = resp.get_json()["data"]
    assert data["total_goals"] == 3
    assert data["completed_goals"] == 1
    assert data["in_progress_goals"] == 1
    assert data["not_started_goals"] == 1
    assert data["overdue_goals"] == 1
    assert data["overall_completion_percentage"] == 50.0
    assert data["daily_summary"]["completed_goals"] == 1
    assert data["weekly_summary"]["in_progress_goals"] == 1
    assert data["monthly_summary"]["not_started_goals"] == 1
    assert len(data["upcoming_deadlines"]) == 1
    assert data["upcoming_deadlines"][0]["title"] == "Weekly Aptitude"
    assert len(data["recent_progress_updates"]) == 2
    assert data["completion_trends"][-1]["progress_logs_count"] == 2
    assert data["completion_trends"][-1]["net_progress_added"] == 9
