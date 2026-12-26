from datetime import date, timedelta

from app.extensions import db
from app.models.aptitude_test import APTITUDE_CATEGORIES
from app.models.weekly_aptitude import (
    WeeklyAptitudeAttempt,
    WeeklyAptitudeChallenge,
    WeeklyAptitudeQuestion,
)
from app.services.weekly_challenge_service import ensure_challenge_for_week
from app.services.weekly_question_generator import validate_generated_question


def _register_user(client, username, password="Password123"):
    resp = client.post(
        "/api/auth/register",
        json={"username": username, "password": password},
    )
    data = resp.get_json()["data"]
    return data["access_token"], data["user"]["student_id"]


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_weekly_challenge_endpoints_require_jwt(client):
    assert client.get("/api/weekly-challenge/current").status_code == 401
    assert client.get("/api/weekly-challenge/1").status_code == 401
    assert client.post("/api/weekly-challenge/1/start").status_code == 401
    assert client.put("/api/weekly-challenge/attempts/1/progress", json={}).status_code == 401
    assert client.post("/api/weekly-challenge/1/submit", json={}).status_code == 401
    assert client.get("/api/weekly-challenge/history").status_code == 401
    assert client.get("/api/weekly-challenge/results/1").status_code == 401


def test_question_validation_and_fallback_generation(app):
    # Valid question passes
    ok, cleaned = validate_generated_question(
        {
            "category": "Quantitative Aptitude",
            "difficulty": "Easy",
            "question_text": "What is 15% of 200 in a campus placement drill?",
            "options": {"A": "20", "B": "25", "C": "30", "D": "35"},
            "correct_option": "C",
            "explanation": "15% of 200 equals 30.",
        }
    )
    assert ok is True
    assert cleaned is not None and len(cleaned["question_hash"]) == 64

    # Duplicate options or invalid category rejected
    bad_opt, _ = validate_generated_question(
        {
            "category": "Quantitative Aptitude",
            "difficulty": "Easy",
            "question_text": "Duplicate option test question text here?",
            "options": {"A": "10", "B": "10", "C": "20", "D": "30"},
            "correct_option": "A",
            "explanation": "Invalid options.",
        }
    )
    assert bad_opt is False

    bad_cat, _ = validate_generated_question(
        {
            "category": "History",
            "difficulty": "Easy",
            "question_text": "Invalid category test question text here?",
            "options": {"A": "10", "B": "15", "C": "20", "D": "30"},
            "correct_option": "A",
            "explanation": "Invalid category.",
        }
    )
    assert bad_cat is False

    # Generating current and next week produces 20 non-duplicate questions across all 4 categories
    with app.app_context():
        ch1, created1 = ensure_challenge_for_week(date.today())
        ch1_again, created1_again = ensure_challenge_for_week(date.today())
        assert created1 is True
        assert created1_again is False
        assert ch1.challenge_id == ch1_again.challenge_id
        assert ch1.total_questions == 20
        assert ch1.total_marks == 100
        assert ch1.time_limit_minutes == 30
        assert ch1.week_start_date.weekday() == 0  # Monday

        q1 = WeeklyAptitudeQuestion.query.filter_by(challenge_id=ch1.challenge_id).all()
        assert len(q1) == 20
        cats = {q.category for q in q1}
        assert cats == set(APTITUDE_CATEGORIES)
        diffs = {q.difficulty for q in q1}
        assert diffs == {"Easy", "Medium", "Hard"}

        ch2, created2 = ensure_challenge_for_week(date.today() + timedelta(days=7))
        assert created2 is True
        assert ch2.challenge_id != ch1.challenge_id
        q2 = WeeklyAptitudeQuestion.query.filter_by(challenge_id=ch2.challenge_id).all()
        assert len(q2) == 20
        hashes1 = {q.question_hash for q in q1}
        hashes2 = {q.question_hash for q in q2}
        assert hashes1.isdisjoint(hashes2)


def test_shared_challenge_flow_auto_save_submit_review_and_isolation(client, app):
    token1, sid1 = _register_user(client, "wac_student_1")
    token2, sid2 = _register_user(client, "wac_student_2")
    assert sid1 != sid2

    # Both students receive the exact same shared weekly challenge
    c1 = client.get("/api/weekly-challenge/current", headers=_auth(token1))
    c2 = client.get("/api/weekly-challenge/current", headers=_auth(token2))
    assert c1.status_code == 200 and c2.status_code == 200
    ch1 = c1.get_json()["data"]
    ch2 = c2.get_json()["data"]
    assert ch1["challenge_id"] == ch2["challenge_id"]
    assert ch1["availability_status"] == "available"
    cid = ch1["challenge_id"]

    # Start attempt -> questions do NOT expose correct_option or explanation before submission
    start_res = client.post(f"/api/weekly-challenge/{cid}/start", headers=_auth(token1))
    assert start_res.status_code == 200
    start_data = start_res.get_json()["data"]
    attempt_id = start_data["attempt"]["attempt_id"]
    questions = start_data["questions"]
    assert len(questions) == 20
    assert "correct_option" not in questions[0]
    assert "explanation" not in questions[0]

    # Attempting to view results while still in progress returns 400
    early_res = client.get(
        f"/api/weekly-challenge/results/{attempt_id}", headers=_auth(token1)
    )
    assert early_res.status_code == 400

    # Save progress mid-test and verify persistence on resume
    prog_res = client.put(
        f"/api/weekly-challenge/attempts/{attempt_id}/progress",
        headers=_auth(token1),
        json={
            "answers": [
                {
                    "question_id": questions[0]["question_id"],
                    "selected_option": "A",
                    "marked_for_review": True,
                }
            ]
        },
    )
    assert prog_res.status_code == 200
    assert prog_res.get_json()["data"]["saved_count"] == 1

    resume_res = client.post(f"/api/weekly-challenge/{cid}/start", headers=_auth(token1))
    assert resume_res.status_code == 200
    resumed_q0 = resume_res.get_json()["data"]["questions"][0]
    assert resumed_q0["selected_option"] == "A"
    assert resumed_q0["marked_for_review"] is True

    # Student 2 cannot save progress or read Student 1's results (403)
    assert (
        client.put(
            f"/api/weekly-challenge/attempts/{attempt_id}/progress",
            headers=_auth(token2),
            json={"answers": []},
        ).status_code
        == 403
    )

    # Fetch ground truth from DB to submit 10 exact correct + 5 incorrect + 5 unattempted
    with app.app_context():
        db_qs = (
            WeeklyAptitudeQuestion.query.filter_by(challenge_id=cid)
            .order_by(WeeklyAptitudeQuestion.question_order.asc())
            .all()
        )
        correct_map = {q.question_id: q.correct_option for q in db_qs}

    wrong_opt = {"A": "B", "B": "C", "C": "D", "D": "A"}
    submit_answers = []
    for idx, q in enumerate(questions):
        qid = q["question_id"]
        if idx < 10:
            submit_answers.append({"question_id": qid, "selected_option": correct_map[qid]})
        elif idx < 15:
            submit_answers.append(
                {"question_id": qid, "selected_option": wrong_opt[correct_map[qid]]}
            )

    # Spoofed score in payload must be ignored; backend grades authoritatively
    sub_res = client.post(
        f"/api/weekly-challenge/{cid}/submit",
        headers=_auth(token1),
        json={"attempt_id": attempt_id, "score": 999, "answers": submit_answers},
    )
    assert sub_res.status_code == 201
    res_data = sub_res.get_json()["data"]
    att = res_data["attempt"]
    assert att["status"] == "submitted"
    assert att["correct_answers"] == 10
    assert att["incorrect_answers"] == 5
    assert att["unattempted_questions"] == 5
    assert att["score"] == 50.0  # 10 * 5 marks
    assert att["accuracy_percentage"] == 66.67  # 10 / 15 * 100
    assert len(res_data["category_breakdown"]) == 4
    assert len(res_data["difficulty_breakdown"]) == 3
    assert len(res_data["answer_review"]) == 20
    assert "correct_option" in res_data["answer_review"][0]
    assert "explanation" in res_data["answer_review"][0]

    # Prevent duplicate submissions & re-starts
    dup_sub = client.post(
        f"/api/weekly-challenge/{cid}/submit",
        headers=_auth(token1),
        json={"attempt_id": attempt_id, "answers": []},
    )
    assert dup_sub.status_code == 409
    dup_start = client.post(f"/api/weekly-challenge/{cid}/start", headers=_auth(token1))
    assert dup_start.status_code == 409

    # Cross-student isolation on completed results
    assert (
        client.get(
            f"/api/weekly-challenge/results/{attempt_id}", headers=_auth(token2)
        ).status_code
        == 403
    )

    # Weekly history for Student 1 vs Student 2
    h1 = client.get("/api/weekly-challenge/history", headers=_auth(token1)).get_json()["data"]
    h2 = client.get("/api/weekly-challenge/history", headers=_auth(token2)).get_json()["data"]
    assert h1["summary"]["total_completed"] == 1
    assert h1["items"][0]["score"] == 50.0
    assert len(h1["trend"]) == 1
    assert h2["summary"]["total_completed"] == 0

    # Integration with existing Aptitude Analytics & Dashboard without double-counting
    apt_an = client.get("/api/aptitude/analytics", headers=_auth(token1)).get_json()["data"]
    assert apt_an["total_tests"] == 1
    assert apt_an["total_correct"] == 10
    assert apt_an["total_incorrect"] == 5
    assert apt_an["overall_accuracy_percentage"] == 66.67
    assert apt_an["source_breakdown"]["manual_tests"]["count"] == 0
    assert apt_an["source_breakdown"]["weekly_challenges"]["count"] == 1

    dash = client.get("/api/dashboard", headers=_auth(token1)).get_json()["data"]
    assert dash["aptitude_summary"]["total_tests"] == 1
    assert dash["aptitude_summary"]["overall_accuracy_percentage"] == 66.67


def test_weekly_challenge_timeout_auto_submission(client, app):
    token, _ = _register_user(client, "wac_timeout_user")
    curr = client.get("/api/weekly-challenge/current", headers=_auth(token)).get_json()["data"]
    cid = curr["challenge_id"]

    start_data = client.post(
        f"/api/weekly-challenge/{cid}/start", headers=_auth(token)
    ).get_json()["data"]
    attempt_id = start_data["attempt"]["attempt_id"]
    q0 = start_data["questions"][0]

    # Save 1 answer, then simulate timer expiration in DB
    client.put(
        f"/api/weekly-challenge/attempts/{attempt_id}/progress",
        headers=_auth(token),
        json={"answers": [{"question_id": q0["question_id"], "selected_option": "A"}]},
    )

    with app.app_context():
        att = db.session.get(WeeklyAptitudeAttempt, attempt_id)
        att.expires_at = att.started_at - timedelta(seconds=5)
        db.session.commit()

    # Checking current challenge auto-finalizes expired attempt as timed_out
    curr_after = client.get(
        "/api/weekly-challenge/current", headers=_auth(token)
    ).get_json()["data"]
    assert curr_after["availability_status"] == "completed"
    assert curr_after["attempt"]["status"] == "timed_out"
    assert curr_after["attempt"]["attempted_questions"] == 1
    assert curr_after["attempt"]["unattempted_questions"] == 19
