from datetime import date, timedelta


def _register_user(client, username="apt_user_1", password="Password123"):
    resp = client.post(
        "/api/auth/register",
        json={"username": username, "password": password},
    )
    data = resp.get_json()["data"]
    return data["access_token"], data["user"]["student_id"]


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def _add_test(client, token: str, **overrides):
    payload = {
        "test_date": date.today().isoformat(),
        "category": "Quantitative Aptitude",
        "total_questions": 30,
        "correct_answers": 18,
        "incorrect_answers": 6,
        "score": 16.5,
        "time_taken": 28,
    }
    payload.update(overrides)
    return client.post("/api/aptitude", headers=_auth(token), json=payload)


def test_aptitude_endpoints_require_jwt(client):
    assert client.post("/api/aptitude", json={}).status_code == 401
    assert client.get("/api/aptitude").status_code == 401
    assert client.get("/api/aptitude/1").status_code == 401
    assert client.put("/api/aptitude/1", json={}).status_code == 401
    assert client.delete("/api/aptitude/1").status_code == 401
    assert client.get("/api/aptitude/analytics").status_code == 401

    bad_hdr = {"Authorization": "Bearer not.a.valid.jwt"}
    assert client.get("/api/aptitude", headers=bad_hdr).status_code == 401
    assert client.get("/api/aptitude/analytics", headers=bad_hdr).status_code == 401


def test_add_aptitude_validation_zero_attempted_and_accuracy(client):
    token, student_id = _register_user(client, "apt_valid_u1")

    # 1 & 8. Valid aptitude record + server-side accuracy calculation (18 / 24 * 100 = 75.0)
    ok = _add_test(
        client,
        token,
        student_id=99999,
        accuracy_percentage=99.99,
        unattempted_questions=6,
    )
    assert ok.status_code == 201
    data = ok.get_json()["data"]
    assert data["student_id"] == student_id
    assert data["attempted_questions"] == 24
    assert data["unattempted_questions"] == 6
    assert data["accuracy_percentage"] == 75.0

    # 7. Zero attempted questions -> handled safely with accuracy 0.0
    zero_att = _add_test(
        client,
        token,
        total_questions=20,
        correct_answers=0,
        incorrect_answers=0,
        score=0.0,
        time_taken=10,
    )
    assert zero_att.status_code == 201
    z_data = zero_att.get_json()["data"]
    assert z_data["attempted_questions"] == 0
    assert z_data["unattempted_questions"] == 20
    assert z_data["accuracy_percentage"] == 0.0

    # 2. Missing fields -> 400
    missing = client.post(
        "/api/aptitude",
        headers=_auth(token),
        json={"category": "Quantitative Aptitude"},
    )
    assert missing.status_code == 400
    err = missing.get_json()["errors"]
    assert "test_date" in err
    assert "total_questions" in err
    assert "correct_answers" in err
    assert "incorrect_answers" in err
    assert "score" in err
    assert "time_taken" in err

    # 3. Invalid category -> 400
    bad_cat = _add_test(client, token, category="General Knowledge")
    assert bad_cat.status_code == 400
    assert "category" in bad_cat.get_json()["errors"]

    # 4. Negative / invalid question counts -> 400
    neg_correct = _add_test(client, token, correct_answers=-1)
    assert neg_correct.status_code == 400
    assert "correct_answers" in neg_correct.get_json()["errors"]

    neg_incorrect = _add_test(client, token, incorrect_answers=-2)
    assert neg_incorrect.status_code == 400
    assert "incorrect_answers" in neg_incorrect.get_json()["errors"]

    zero_total = _add_test(
        client, token, total_questions=0, correct_answers=0, incorrect_answers=0
    )
    assert zero_total.status_code == 400
    assert "total_questions" in zero_total.get_json()["errors"]

    # 5. Incorrect question totals -> 400
    exceed = _add_test(
        client, token, total_questions=10, correct_answers=7, incorrect_answers=5
    )
    assert exceed.status_code == 400
    assert "correct_answers" in exceed.get_json()["errors"]

    bad_unattempted = _add_test(
        client,
        token,
        total_questions=10,
        correct_answers=4,
        incorrect_answers=2,
        unattempted_questions=1,
    )
    assert bad_unattempted.status_code == 400
    assert "unattempted_questions" in bad_unattempted.get_json()["errors"]

    # 6. Invalid marks (negative, string, bool) & invalid time_taken -> 400
    neg_score = _add_test(client, token, score=-5)
    assert neg_score.status_code == 400
    assert "score" in neg_score.get_json()["errors"]

    str_score = _add_test(client, token, score="twenty")
    assert str_score.status_code == 400
    assert "score" in str_score.get_json()["errors"]

    bool_score = _add_test(client, token, score=True)
    assert bool_score.status_code == 400
    assert "score" in bool_score.get_json()["errors"]

    bad_time = _add_test(client, token, time_taken=0)
    assert bad_time.status_code == 400
    assert "time_taken" in bad_time.get_json()["errors"]


def test_aptitude_crud_update_recalculation_and_ownership(client):
    tok_a, id_a = _register_user(client, "apt_owner_a")
    tok_b, id_b = _register_user(client, "apt_other_b")

    created = _add_test(client, tok_a, student_id=id_b)
    assert created.status_code == 201
    rec = created.get_json()["data"]
    assert rec["student_id"] == id_a
    tid = rec["test_id"]

    # Non-existent ID -> 404
    assert client.get("/api/aptitude/99999", headers=_auth(tok_a)).status_code == 404
    assert (
        client.put("/api/aptitude/99999", headers=_auth(tok_a), json={"score": 20.0})
        .status_code
        == 404
    )
    assert client.delete("/api/aptitude/99999", headers=_auth(tok_a)).status_code == 404

    # 19. Cross-student access -> 403 Forbidden
    assert client.get(f"/api/aptitude/{tid}", headers=_auth(tok_b)).status_code == 403
    assert (
        client.put(f"/api/aptitude/{tid}", headers=_auth(tok_b), json={"score": 0.0})
        .status_code
        == 403
    )
    assert client.delete(f"/api/aptitude/{tid}", headers=_auth(tok_b)).status_code == 403

    # 10. View individual record
    single = client.get(f"/api/aptitude/{tid}", headers=_auth(tok_a))
    assert single.status_code == 200
    assert single.get_json()["data"]["test_id"] == tid

    # Invalid partial update exceeding total_questions -> 400
    bad_upd = client.put(
        f"/api/aptitude/{tid}",
        headers=_auth(tok_a),
        json={"correct_answers": 28},
    )
    assert bad_upd.status_code == 400

    # Empty PUT -> 400
    assert client.put(f"/api/aptitude/{tid}", headers=_auth(tok_a), json={}).status_code == 400

    # 11 & 12. Update record & verify accuracy recalculation
    upd = client.put(
        f"/api/aptitude/{tid}",
        headers=_auth(tok_a),
        json={
            "correct_answers": 20,
            "incorrect_answers": 5,
            "score": 19.0,
            "accuracy_percentage": 100.0,
        },
    )
    assert upd.status_code == 200
    upd_data = upd.get_json()["data"]
    assert upd_data["attempted_questions"] == 25
    assert upd_data["unattempted_questions"] == 5
    assert upd_data["accuracy_percentage"] == 80.0
    assert upd_data["score"] == 19.0

    # 13. Delete record
    deleted = client.delete(f"/api/aptitude/{tid}", headers=_auth(tok_a))
    assert deleted.status_code == 200
    assert client.get(f"/api/aptitude/{tid}", headers=_auth(tok_a)).status_code == 404


def test_aptitude_list_filter_search_date_range_and_pagination(client):
    token, _ = _register_user(client, "apt_list_user")
    today = date.today()

    samples = [
        {
            "test_date": (today - timedelta(days=10)).isoformat(),
            "category": "Quantitative Aptitude",
            "total_questions": 20,
            "correct_answers": 16,
            "incorrect_answers": 4,
            "score": 15.0,
            "time_taken": 20,
        },
        {
            "test_date": (today - timedelta(days=5)).isoformat(),
            "category": "Logical Reasoning",
            "total_questions": 25,
            "correct_answers": 20,
            "incorrect_answers": 5,
            "score": 18.75,
            "time_taken": 25,
        },
        {
            "test_date": (today - timedelta(days=2)).isoformat(),
            "category": "Verbal Ability",
            "total_questions": 30,
            "correct_answers": 24,
            "incorrect_answers": 3,
            "score": 23.25,
            "time_taken": 22,
        },
        {
            "test_date": today.isoformat(),
            "category": "Data Interpretation",
            "total_questions": 20,
            "correct_answers": 12,
            "incorrect_answers": 4,
            "score": 11.0,
            "time_taken": 30,
        },
    ]
    for item in samples:
        assert _add_test(client, token, **item).status_code == 201

    # 9. View all aptitude records
    all_resp = client.get("/api/aptitude", headers=_auth(token))
    assert all_resp.status_code == 200
    assert all_resp.get_json()["meta"]["total_items"] == 4
    assert all_resp.get_json()["data"][0]["category"] == "Data Interpretation"

    # 14. Filter by category
    cat_resp = client.get(
        "/api/aptitude?category=Logical%20Reasoning", headers=_auth(token)
    )
    assert cat_resp.status_code == 200
    assert cat_resp.get_json()["meta"]["total_items"] == 1
    assert cat_resp.get_json()["data"][0]["category"] == "Logical Reasoning"

    # 15. Search
    search_resp = client.get("/api/aptitude?search=Verbal", headers=_auth(token))
    assert search_resp.status_code == 200
    assert [r["category"] for r in search_resp.get_json()["data"]] == ["Verbal Ability"]

    # Date range filter
    d_start = (today - timedelta(days=6)).isoformat()
    d_end = (today - timedelta(days=1)).isoformat()
    range_resp = client.get(
        f"/api/aptitude?start_date={d_start}&end_date={d_end}",
        headers=_auth(token),
    )
    assert range_resp.status_code == 200
    assert range_resp.get_json()["meta"]["total_items"] == 2

    # 16. Pagination
    p1 = client.get("/api/aptitude?page=1&per_page=2", headers=_auth(token))
    p2 = client.get("/api/aptitude?page=2&per_page=2", headers=_auth(token))
    assert len(p1.get_json()["data"]) == 2
    assert len(p2.get_json()["data"]) == 2
    assert p1.get_json()["meta"]["total_pages"] == 2
    assert p1.get_json()["meta"]["has_next"] is True
    assert p2.get_json()["meta"]["has_prev"] is True

    # Sort by score desc
    score_desc = client.get(
        "/api/aptitude?sort_by=score&sort_order=desc", headers=_auth(token)
    )
    assert score_desc.status_code == 200
    assert score_desc.get_json()["data"][0]["score"] == 23.25


def test_aptitude_analytics_empty_and_populated(client):
    token, _ = _register_user(client, "apt_analytics_u")

    # 17a. Empty dataset -> safe zeroed analytics
    empty_resp = client.get("/api/aptitude/analytics", headers=_auth(token))
    assert empty_resp.status_code == 200
    empty_data = empty_resp.get_json()["data"]
    assert empty_data["total_tests"] == 0
    assert empty_data["total_questions_attempted"] == 0
    assert empty_data["overall_accuracy_percentage"] == 0.0
    assert empty_data["average_score"] == 0.0
    assert empty_data["highest_score"] == 0.0
    assert empty_data["by_category"] == []
    assert len(empty_data["weekly_activity"]) == 8
    assert len(empty_data["monthly_activity"]) == 6
    assert empty_data["recent_tests"] == []
    assert empty_data["areas_requiring_improvement"]["weakest_category"] is None

    # 17b. Populated dataset
    today = date.today()
    records = [
        {
            "test_date": (today - timedelta(days=3)).isoformat(),
            "category": "Quantitative Aptitude",
            "total_questions": 20,
            "correct_answers": 16,
            "incorrect_answers": 4,
            "score": 16.0,
            "time_taken": 20,
        },
        {
            "test_date": today.isoformat(),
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
            "correct_answers": 12,
            "incorrect_answers": 8,
            "score": 12.0,
            "time_taken": 26,
        },
    ]
    for rec in records:
        assert _add_test(client, token, **rec).status_code == 201

    resp = client.get("/api/aptitude/analytics", headers=_auth(token))
    assert resp.status_code == 200
    data = resp.get_json()["data"]
    assert data["total_tests"] == 3
    assert data["total_questions"] == 60
    assert data["total_questions_attempted"] == 60
    assert data["total_correct"] == 46
    assert data["total_incorrect"] == 14
    assert data["overall_accuracy_percentage"] == 76.67
    assert data["average_score"] == 15.33
    assert data["highest_score"] == 18.0
    assert data["average_time_taken_minutes"] == 22.0

    quant_perf = data["category_performance"]["Quantitative Aptitude"]
    assert quant_perf["tests_count"] == 2
    assert quant_perf["accuracy_percentage"] == 85.0
    assert quant_perf["average_score"] == 17.0
    assert quant_perf["highest_score"] == 18.0

    lr_perf = data["category_performance"]["Logical Reasoning"]
    assert lr_perf["tests_count"] == 1
    assert lr_perf["accuracy_percentage"] == 60.0

    va_perf = data["category_performance"]["Verbal Ability"]
    assert va_perf["tests_count"] == 0
    assert va_perf["accuracy_percentage"] == 0.0

    assert data["weekly_activity"][-1]["tests_count"] == 3
    assert data["monthly_activity"][-1]["tests_count"] == 3
    assert len(data["recent_tests"]) == 3
    assert data["areas_requiring_improvement"]["weakest_category"] == "Logical Reasoning"
    assert data["areas_requiring_improvement"]["weakest_accuracy_percentage"] == 60.0
    assert len(data["areas_requiring_improvement"]["low_accuracy_categories"]) == 1
