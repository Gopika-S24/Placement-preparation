from datetime import date, timedelta


def _register_user(client, username="dsa_student", password="Password123"):
    resp = client.post(
        "/api/auth/register",
        json={"username": username, "password": password},
    )
    data = resp.get_json()["data"]
    return data["access_token"], data["user"]["student_id"]


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def _add_problem(client, token: str, **overrides):
    payload = {
        "title": "Two Sum",
        "platform": "LeetCode",
        "difficulty": "Easy",
        "topic": "Arrays",
        "problem_url": "https://leetcode.com/problems/two-sum/",
        "solving_status": "Solved",
        "solving_date": date.today().isoformat(),
        "notes": "Hash map O(n)",
    }
    payload.update(overrides)
    return client.post("/api/dsa", headers=_auth(token), json=payload)


def test_dsa_endpoints_require_jwt(client):
    assert client.post("/api/dsa", json={"title": "Two Sum"}).status_code == 401
    assert client.get("/api/dsa").status_code == 401
    assert client.get("/api/dsa/1").status_code == 401
    assert client.put("/api/dsa/1", json={"title": "New"}).status_code == 401
    assert client.delete("/api/dsa/1").status_code == 401
    assert client.get("/api/dsa/analytics").status_code == 401


def test_add_dsa_problem_valid_missing_invalid_and_duplicate(client):
    token, student_id = _register_user(client, "dsa_u1")

    # 1. Valid problem
    ok = _add_problem(client, token)
    assert ok.status_code == 201
    body = ok.get_json()
    assert body["success"] is True
    assert body["data"]["student_id"] == student_id
    assert body["data"]["title"] == "Two Sum"

    # Duplicate title + platform -> 409
    dup = _add_problem(client, token, title="two sum", platform="LeetCode")
    assert dup.status_code == 409

    # 2. Missing fields -> 400
    missing = client.post("/api/dsa", headers=_auth(token), json={"title": "Only Title"})
    assert missing.status_code == 400
    err = missing.get_json()["errors"]
    assert "platform" in err and "difficulty" in err and "topic" in err

    # 3. Invalid difficulty -> 400
    bad_diff = _add_problem(client, token, title="Valid Title", difficulty="Extreme")
    assert bad_diff.status_code == 400
    assert "difficulty" in bad_diff.get_json()["errors"]

    # 4. Invalid platform -> 400
    bad_plat = _add_problem(client, token, title="Another Title", platform="UnknownSite")
    assert bad_plat.status_code == 400
    assert "platform" in bad_plat.get_json()["errors"]


def test_view_update_delete_and_ownership_isolation(client):
    token_a, id_a = _register_user(client, "owner_a")
    token_b, id_b = _register_user(client, "other_b")

    # Student A adds problem even if payload attempts to spoof student_id
    create_resp = _add_problem(
        client,
        token_a,
        title="Binary Tree Level Order Traversal",
        topic="Trees",
        difficulty="Medium",
        student_id=id_b,
    )
    assert create_resp.status_code == 201
    prob = create_resp.get_json()["data"]
    assert prob["student_id"] == id_a
    pid = prob["problem_id"]

    # 6. View individual problem
    get_ok = client.get(f"/api/dsa/{pid}", headers=_auth(token_a))
    assert get_ok.status_code == 200
    assert get_ok.get_json()["data"]["problem_id"] == pid

    # 16. Other student cannot view, update, or delete
    assert client.get(f"/api/dsa/{pid}", headers=_auth(token_b)).status_code == 404
    assert (
        client.put(f"/api/dsa/{pid}", headers=_auth(token_b), json={"notes": "hack"})
        .status_code
        == 404
    )
    assert client.delete(f"/api/dsa/{pid}", headers=_auth(token_b)).status_code == 404

    # 7. Update problem
    upd = client.put(
        f"/api/dsa/{pid}",
        headers=_auth(token_a),
        json={
            "solving_status": "Revisit",
            "notes": "Practice iterative BFS again",
            "topic": "Binary Search Trees",
        },
    )
    assert upd.status_code == 200
    assert upd.get_json()["data"]["solving_status"] == "Revisit"
    assert upd.get_json()["data"]["topic"] == "Binary Search Trees"

    # 8. Delete problem
    deleted = client.delete(f"/api/dsa/{pid}", headers=_auth(token_a))
    assert deleted.status_code == 200
    assert client.get(f"/api/dsa/{pid}", headers=_auth(token_a)).status_code == 404


def test_list_search_filter_sort_and_pagination(client):
    token, _ = _register_user(client, "filter_user")
    today = date.today()
    yesterday = today - timedelta(days=1)
    last_week = today - timedelta(days=7)

    samples = [
        {
            "title": "Binary Tree Inorder",
            "platform": "LeetCode",
            "difficulty": "Easy",
            "topic": "Trees",
            "solving_status": "Solved",
            "solving_date": today.isoformat(),
        },
        {
            "title": "House Robber",
            "platform": "LeetCode",
            "difficulty": "Medium",
            "topic": "Dynamic Programming",
            "solving_status": "Solved",
            "solving_date": yesterday.isoformat(),
        },
        {
            "title": "Shortest Path in Grid",
            "platform": "GeeksforGeeks",
            "difficulty": "Hard",
            "topic": "Graphs",
            "solving_status": "Attempted",
            "solving_date": last_week.isoformat(),
        },
        {
            "title": "Valid Parentheses",
            "platform": "HackerRank",
            "difficulty": "Easy",
            "topic": "Stacks",
            "solving_status": "Solved",
            "solving_date": today.isoformat(),
        },
        {
            "title": "Merge K Sorted Lists",
            "platform": "LeetCode",
            "difficulty": "Hard",
            "topic": "Heaps",
            "solving_status": "Revisit",
            "solving_date": yesterday.isoformat(),
        },
    ]
    for item in samples:
        assert _add_problem(client, token, **item).status_code == 201

    # 5. View all
    all_resp = client.get("/api/dsa", headers=_auth(token))
    assert all_resp.status_code == 200
    assert all_resp.get_json()["meta"]["total_items"] == 5

    # 9. Search by title
    search_resp = client.get("/api/dsa?search=Tree", headers=_auth(token))
    assert search_resp.status_code == 200
    assert [p["title"] for p in search_resp.get_json()["data"]] == ["Binary Tree Inorder"]

    # 10. Filter by topic
    topic_resp = client.get("/api/dsa?topic=Dynamic%20Programming", headers=_auth(token))
    assert topic_resp.status_code == 200
    assert len(topic_resp.get_json()["data"]) == 1

    # 11. Filter by platform
    plat_resp = client.get("/api/dsa?platform=LeetCode", headers=_auth(token))
    assert plat_resp.status_code == 200
    assert plat_resp.get_json()["meta"]["total_items"] == 3

    # 12. Combine multiple filters + date range
    combo = client.get(
        f"/api/dsa?platform=LeetCode&solving_status=Solved&start_date={yesterday.isoformat()}&end_date={today.isoformat()}",
        headers=_auth(token),
    )
    assert combo.status_code == 200
    assert combo.get_json()["meta"]["total_items"] == 2

    # 13. Pagination
    page1 = client.get("/api/dsa?page=1&per_page=2", headers=_auth(token))
    page2 = client.get("/api/dsa?page=2&per_page=2", headers=_auth(token))
    assert len(page1.get_json()["data"]) == 2
    assert len(page2.get_json()["data"]) == 2
    assert page1.get_json()["meta"]["total_pages"] == 3
    assert page1.get_json()["meta"]["has_next"] is True
    assert page2.get_json()["meta"]["has_prev"] is True


def test_dsa_analytics_empty_and_populated(client):
    token, _ = _register_user(client, "analytics_user")

    # Empty dataset -> zeroed analytics without error
    empty_resp = client.get("/api/dsa/analytics", headers=_auth(token))
    assert empty_resp.status_code == 200
    empty_data = empty_resp.get_json()["data"]
    assert empty_data["total_problems"] == 0
    assert empty_data["total_solved"] == 0
    assert empty_data["solving_percentage"] == 0.0
    assert empty_data["by_topic"] == []
    assert empty_data["by_platform"] == []
    assert len(empty_data["weekly_activity"]) == 8
    assert len(empty_data["monthly_activity"]) == 6
    assert empty_data["recent_solved"] == []

    # Populate records
    today = date.today().isoformat()
    assert _add_problem(
        client,
        token,
        title="P1",
        platform="LeetCode",
        difficulty="Easy",
        topic="Arrays",
        solving_status="Solved",
        solving_date=today,
    ).status_code == 201
    assert _add_problem(
        client,
        token,
        title="P2",
        platform="LeetCode",
        difficulty="Medium",
        topic="Arrays",
        solving_status="Todo",
        solving_date=None,
    ).status_code == 201
    assert _add_problem(
        client,
        token,
        title="P3",
        platform="GeeksforGeeks",
        difficulty="Hard",
        topic="Graphs",
        solving_status="Solved",
        solving_date=today,
    ).status_code == 201

    resp = client.get("/api/dsa/analytics", headers=_auth(token))
    assert resp.status_code == 200
    data = resp.get_json()["data"]
    assert data["total_problems"] == 3
    assert data["total_solved"] == 2
    assert data["solving_percentage"] == 66.67
    assert data["by_difficulty"] == {"Easy": 1, "Medium": 1, "Hard": 1}
    assert data["solved_by_difficulty"] == {"Easy": 1, "Medium": 0, "Hard": 1}

    arrays_stat = next(t for t in data["by_topic"] if t["topic"] == "Arrays")
    assert arrays_stat == {"topic": "Arrays", "total": 2, "solved": 1, "solving_percentage": 50.0}
    assert data["weekly_activity"][-1]["solved_count"] == 2
    assert data["monthly_activity"][-1]["solved_count"] == 2
    assert len(data["recent_solved"]) == 2
