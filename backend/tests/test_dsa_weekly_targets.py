def _register_user(client, username="weekly_student", password="Password123"):
    resp = client.post(
        "/api/auth/register",
        json={"username": username, "password": password},
    )
    data = resp.get_json()["data"]
    return data["access_token"], data["user"]["student_id"]


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_weekly_target_endpoints_require_jwt(client):
    assert client.get("/api/dsa/status").status_code == 401
    assert client.get("/api/dsa/weekly-targets").status_code == 401
    assert (
        client.post(
            "/api/dsa/weekly-targets",
            json={
                "topic": "Arrays",
                "target_count": 5,
                "week_start_date": "2026-12-21",
                "week_end_date": "2026-12-27",
            },
        ).status_code
        == 401
    )
    assert client.put("/api/dsa/weekly-targets/1", json={"target_count": 8}).status_code == 401
    assert client.delete("/api/dsa/weekly-targets/1").status_code == 401


def test_dsa_connection_status_endpoint(client):
    token, _ = _register_user(client, username="status_student")
    resp = client.get("/api/dsa/status", headers=_auth(token))
    assert resp.status_code == 200
    body = resp.get_json()
    assert body["success"] is True
    assert body["data"] == {"api_connected": True, "database_connected": True}


def test_weekly_target_validation_and_duplicate_prevention(client):
    token, _ = _register_user(client, username="val_weekly_student")

    # Missing fields
    assert (
        client.post("/api/dsa/weekly-targets", headers=_auth(token), json={}).status_code
        == 400
    )

    # Non-positive target_count
    assert (
        client.post(
            "/api/dsa/weekly-targets",
            headers=_auth(token),
            json={
                "topic": "Arrays",
                "target_count": 0,
                "week_start_date": "2026-12-21",
                "week_end_date": "2026-12-27",
            },
        ).status_code
        == 400
    )

    # End date before or equal to start date
    assert (
        client.post(
            "/api/dsa/weekly-targets",
            headers=_auth(token),
            json={
                "topic": "Arrays",
                "target_count": 10,
                "week_start_date": "2026-12-27",
                "week_end_date": "2026-12-21",
            },
        ).status_code
        == 400
    )

    # Invalid week span (> 7 days apart)
    assert (
        client.post(
            "/api/dsa/weekly-targets",
            headers=_auth(token),
            json={
                "topic": "Arrays",
                "target_count": 10,
                "week_start_date": "2026-12-01",
                "week_end_date": "2026-12-28",
            },
        ).status_code
        == 400
    )

    # Invalid topic
    assert (
        client.post(
            "/api/dsa/weekly-targets",
            headers=_auth(token),
            json={
                "topic": "Quantum Computing",
                "target_count": 5,
                "week_start_date": "2026-12-21",
                "week_end_date": "2026-12-27",
            },
        ).status_code
        == 400
    )

    # Valid creation + duplicate prevention for same topic & overlapping week
    create_resp = client.post(
        "/api/dsa/weekly-targets",
        headers=_auth(token),
        json={
            "topic": "Arrays",
            "target_count": 10,
            "week_start_date": "2026-12-21",
            "week_end_date": "2026-12-27",
        },
    )
    assert create_resp.status_code == 201
    assert create_resp.get_json()["data"]["solved_count"] == 0

    dup_resp = client.post(
        "/api/dsa/weekly-targets",
        headers=_auth(token),
        json={
            "topic": "Arrays",
            "target_count": 8,
            "week_start_date": "2026-12-21",
            "week_end_date": "2026-12-27",
        },
    )
    assert dup_resp.status_code == 409

    # Different topic in the same week succeeds
    other_topic_resp = client.post(
        "/api/dsa/weekly-targets",
        headers=_auth(token),
        json={
            "topic": "Stacks",
            "target_count": 20,
            "week_start_date": "2026-12-21",
            "week_end_date": "2026-12-27",
        },
    )
    assert other_topic_resp.status_code == 201


def test_weekly_target_auto_progress_and_mutations(client):
    token, _ = _register_user(client, username="auto_progress_student")

    # Target: Arrays 3 problems for week Dec 21 - Dec 27
    t_resp = client.post(
        "/api/dsa/weekly-targets",
        headers=_auth(token),
        json={
            "topic": "Arrays",
            "target_count": 3,
            "week_start_date": "2026-12-21",
            "week_end_date": "2026-12-27",
        },
    )
    assert t_resp.status_code == 201
    target_id = t_resp.get_json()["data"]["target_id"]

    # Add 1 Solved problem inside target week
    p1 = client.post(
        "/api/dsa",
        headers=_auth(token),
        json={
            "title": "Two Sum",
            "platform": "LeetCode",
            "difficulty": "Easy",
            "topic": "Arrays",
            "solving_status": "Solved",
            "solving_date": "2026-12-22",
        },
    ).get_json()["data"]

    # Add 1 Attempted problem inside week (should NOT count)
    p2 = client.post(
        "/api/dsa",
        headers=_auth(token),
        json={
            "title": "3Sum",
            "platform": "LeetCode",
            "difficulty": "Medium",
            "topic": "Arrays",
            "solving_status": "Attempted",
            "solving_date": "2026-12-23",
        },
    ).get_json()["data"]

    # Add 1 Solved Arrays problem OUTSIDE target week (should NOT count)
    client.post(
        "/api/dsa",
        headers=_auth(token),
        json={
            "title": "Best Time to Buy",
            "platform": "LeetCode",
            "difficulty": "Easy",
            "topic": "Arrays",
            "solving_status": "Solved",
            "solving_date": "2026-12-10",
        },
    )

    # Check progress -> 1 / 3 (33.3%)
    list_resp = client.get(
        "/api/dsa/weekly-targets?week_start_date=2026-12-21&week_end_date=2026-12-27",
        headers=_auth(token),
    )
    assert list_resp.status_code == 200
    items = list_resp.get_json()["data"]
    assert len(items) == 1
    assert items[0]["solved_count"] == 1
    assert items[0]["completion_percentage"] == 33.3
    assert items[0]["is_exceeded"] is False

    # Change p2 to Solved -> progress updates automatically to 2 / 3
    client.put(
        f"/api/dsa/{p2['problem_id']}",
        headers=_auth(token),
        json={"solving_status": "Solved"},
    )
    items = client.get("/api/dsa/weekly-targets", headers=_auth(token)).get_json()["data"]
    assert items[0]["solved_count"] == 2

    # Add 2 more Solved Arrays problems -> exceeds target: 4 / 3 capped at 100%, is_exceeded=True
    for title in ("Subarray Sum", "Merge Intervals"):
        client.post(
            "/api/dsa",
            headers=_auth(token),
            json={
                "title": title,
                "platform": "LeetCode",
                "difficulty": "Medium",
                "topic": "Arrays",
                "solving_status": "Solved",
                "solving_date": "2026-12-24",
            },
        )
    items = client.get("/api/dsa/weekly-targets", headers=_auth(token)).get_json()["data"]
    assert items[0]["solved_count"] == 4
    assert items[0]["completion_percentage"] == 100
    assert items[0]["is_exceeded"] is True
    assert items[0]["exceeded_by"] == 1

    # Change p1 topic to Trees -> Arrays drops to 3
    client.put(
        f"/api/dsa/{p1['problem_id']}",
        headers=_auth(token),
        json={"topic": "Trees"},
    )
    items = client.get("/api/dsa/weekly-targets", headers=_auth(token)).get_json()["data"]
    assert items[0]["solved_count"] == 3
    assert items[0]["is_exceeded"] is False

    # Delete p2 -> Arrays drops to 2
    client.delete(f"/api/dsa/{p2['problem_id']}", headers=_auth(token))
    items = client.get("/api/dsa/weekly-targets", headers=_auth(token)).get_json()["data"]
    assert items[0]["solved_count"] == 2

    # Edit target_count to 2 -> 2 / 2 = 100%
    upd = client.put(
        f"/api/dsa/weekly-targets/{target_id}",
        headers=_auth(token),
        json={"target_count": 2},
    )
    assert upd.status_code == 200
    assert upd.get_json()["data"]["completion_percentage"] == 100

    # Delete target
    assert client.delete(f"/api/dsa/weekly-targets/{target_id}", headers=_auth(token)).status_code == 200
    assert client.get("/api/dsa/weekly-targets", headers=_auth(token)).get_json()["data"] == []


def test_weekly_target_cross_student_isolation(client):
    token_a, _ = _register_user(client, username="student_alpha")
    token_b, _ = _register_user(client, username="student_beta")

    created = client.post(
        "/api/dsa/weekly-targets",
        headers=_auth(token_a),
        json={
            "topic": "Graphs",
            "target_count": 5,
            "week_start_date": "2026-12-21",
            "week_end_date": "2026-12-27",
        },
    ).get_json()["data"]
    target_id = created["target_id"]

    # Student B cannot see, update, or delete Student A's target
    assert client.get("/api/dsa/weekly-targets", headers=_auth(token_b)).get_json()["data"] == []
    assert (
        client.put(
            f"/api/dsa/weekly-targets/{target_id}",
            headers=_auth(token_b),
            json={"target_count": 2},
        ).status_code
        == 403
    )
    assert client.delete(f"/api/dsa/weekly-targets/{target_id}", headers=_auth(token_b)).status_code == 403
