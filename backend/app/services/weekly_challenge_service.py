"""Service layer for Weekly Aptitude Challenge lifecycle, attempts, grading,
history, and analytics integration.
"""

from collections import defaultdict
from datetime import date, timedelta
import logging

from sqlalchemy.exc import IntegrityError

from app.extensions import db
from app.models.aptitude_test import APTITUDE_CATEGORIES
from app.models.student import utcnow_naive
from app.models.weekly_aptitude import (
    CHALLENGE_DIFFICULTIES,
    CHALLENGE_OPTION_KEYS,
    WeeklyAptitudeAnswer,
    WeeklyAptitudeAttempt,
    WeeklyAptitudeChallenge,
    WeeklyAptitudeQuestion,
)
from app.services.auth_service import ServiceError
from app.services.dsa_service import _ensure_active_student
from app.services.weekly_question_generator import (
    generate_weekly_questions,
    get_week_window,
)

logger = logging.getLogger(__name__)

DEFAULT_QUESTION_COUNT = 20
DEFAULT_MARKS_PER_QUESTION = 5
DEFAULT_TIME_LIMIT_MINUTES = 30


def _format_week_title(week_key: str, week_start: date, week_end: date) -> str:
    week_num = week_key.split("-W")[-1] if "-W" in week_key else week_key
    start_lbl = week_start.strftime("%d %b")
    end_lbl = week_end.strftime("%d %b %Y")
    return f"Weekly Aptitude Challenge — Week {week_num} ({start_lbl} – {end_lbl})"


def ensure_challenge_for_week(
    reference_date: date | None = None,
) -> tuple[WeeklyAptitudeChallenge, bool]:
    """Return the shared WeeklyAptitudeChallenge for the given week, creating it if missing.

    Returns (challenge, created_flag). Safe against duplicate creation on concurrent requests.
    """
    week_key, week_start, week_end = get_week_window(reference_date)
    existing = WeeklyAptitudeChallenge.query.filter_by(week_key=week_key).first()
    if existing is not None:
        return existing, False

    recent_rows = (
        WeeklyAptitudeQuestion.query.with_entities(
            WeeklyAptitudeQuestion.question_hash,
            WeeklyAptitudeQuestion.question_text,
        )
        .order_by(WeeklyAptitudeQuestion.question_id.desc())
        .limit(240)
        .all()
    )
    existing_hashes = {row[0] for row in recent_rows if row[0]}
    recent_texts = [row[1] for row in recent_rows[:20] if row[1]]

    generated_items, gen_mode, ai_provider = generate_weekly_questions(
        week_key=week_key,
        existing_hashes=existing_hashes,
        recent_question_texts=recent_texts,
    )

    total_q = len(generated_items)
    marks_per_q = DEFAULT_MARKS_PER_QUESTION
    total_marks = total_q * marks_per_q

    challenge = WeeklyAptitudeChallenge(
        week_key=week_key,
        title=_format_week_title(week_key, week_start, week_end),
        description=(
            "Standardized 20-question weekly placement assessment covering "
            "Quantitative Aptitude, Logical Reasoning, Verbal Ability, and Data Interpretation."
        ),
        week_start_date=week_start,
        week_end_date=week_end,
        total_questions=total_q,
        marks_per_question=marks_per_q,
        total_marks=total_marks,
        time_limit_minutes=DEFAULT_TIME_LIMIT_MINUTES,
        categories=list(APTITUDE_CATEGORIES),
        generation_mode=gen_mode,
        ai_provider=ai_provider,
        status="published",
        published_at=utcnow_naive(),
    )

    try:
        db.session.add(challenge)
        db.session.flush()

        for idx, item in enumerate(generated_items, start=1):
            q = WeeklyAptitudeQuestion(
                challenge_id=challenge.challenge_id,
                question_order=idx,
                category=item["category"],
                difficulty=item["difficulty"],
                question_text=item["question_text"],
                question_hash=item["question_hash"],
                option_a=item["options"]["A"],
                option_b=item["options"]["B"],
                option_c=item["options"]["C"],
                option_d=item["options"]["D"],
                correct_option=item["correct_option"],
                explanation=item["explanation"],
                marks=marks_per_q,
                source_name=item["source_name"],
                source_url=item.get("source_url"),
            )
            db.session.add(q)

        db.session.commit()
        return challenge, True
    except IntegrityError:
        db.session.rollback()
        winner = WeeklyAptitudeChallenge.query.filter_by(week_key=week_key).first()
        if winner is not None:
            return winner, False
        raise


def _get_challenge_or_404(challenge_id: int) -> WeeklyAptitudeChallenge:
    challenge = db.session.get(WeeklyAptitudeChallenge, challenge_id)
    if challenge is None:
        raise ServiceError("Weekly challenge not found", status_code=404)
    return challenge


def _get_owned_attempt(student_id: int, attempt_id: int) -> WeeklyAptitudeAttempt:
    attempt = db.session.get(WeeklyAptitudeAttempt, attempt_id)
    if attempt is None:
        raise ServiceError("Weekly challenge attempt not found", status_code=404)
    if int(attempt.student_id) != student_id:
        raise ServiceError(
            "You do not have permission to access this resource", status_code=403
        )
    return attempt


def _compute_breakdowns_and_grade(
    questions: list[WeeklyAptitudeQuestion],
    answer_rows_by_qid: dict[int, WeeklyAptitudeAnswer],
) -> tuple[dict, list[dict], list[dict]]:
    """Evaluate answers server-side and build category + difficulty breakdowns."""
    cat_stats = {
        cat: {
            "category": cat,
            "total": 0,
            "attempted": 0,
            "correct": 0,
            "incorrect": 0,
            "unattempted": 0,
            "score": 0.0,
            "max_score": 0.0,
            "accuracy_percentage": 0.0,
        }
        for cat in APTITUDE_CATEGORIES
    }
    diff_stats = {
        diff: {
            "difficulty": diff,
            "total": 0,
            "attempted": 0,
            "correct": 0,
            "incorrect": 0,
            "unattempted": 0,
            "accuracy_percentage": 0.0,
        }
        for diff in CHALLENGE_DIFFICULTIES
    }

    correct_count = 0
    incorrect_count = 0
    unattempted_count = 0
    total_score = 0.0
    max_score = 0.0

    for q in questions:
        qid = int(q.question_id)
        q_marks = float(q.marks)
        max_score += q_marks

        ans = answer_rows_by_qid.get(qid)
        selected = ans.selected_option if ans is not None else None
        is_attempted = selected in CHALLENGE_OPTION_KEYS
        is_correct = bool(is_attempted and selected == q.correct_option)
        marks_awarded = q_marks if is_correct else 0.0

        if ans is not None:
            ans.is_correct = is_correct
            ans.marks_awarded = marks_awarded

        cat_entry = cat_stats[q.category]
        diff_entry = diff_stats[q.difficulty]

        cat_entry["total"] += 1
        cat_entry["max_score"] += q_marks
        diff_entry["total"] += 1

        if not is_attempted:
            unattempted_count += 1
            cat_entry["unattempted"] += 1
            diff_entry["unattempted"] += 1
        elif is_correct:
            correct_count += 1
            total_score += marks_awarded
            cat_entry["attempted"] += 1
            cat_entry["correct"] += 1
            cat_entry["score"] += marks_awarded
            diff_entry["attempted"] += 1
            diff_entry["correct"] += 1
        else:
            incorrect_count += 1
            cat_entry["attempted"] += 1
            cat_entry["incorrect"] += 1
            diff_entry["attempted"] += 1
            diff_entry["incorrect"] += 1

    category_breakdown = []
    for cat in APTITUDE_CATEGORIES:
        c = cat_stats[cat]
        if c["total"] > 0:
            att = c["attempted"]
            c["accuracy_percentage"] = round((c["correct"] / att) * 100.0, 2) if att > 0 else 0.0
            c["score"] = round(c["score"], 2)
            c["max_score"] = round(c["max_score"], 2)
            category_breakdown.append(c)

    difficulty_breakdown = []
    for diff in CHALLENGE_DIFFICULTIES:
        d = diff_stats[diff]
        if d["total"] > 0:
            att = d["attempted"]
            d["accuracy_percentage"] = round((d["correct"] / att) * 100.0, 2) if att > 0 else 0.0
            difficulty_breakdown.append(d)

    attempted_total = correct_count + incorrect_count
    accuracy_pct = (
        round((correct_count / attempted_total) * 100.0, 2)
        if attempted_total > 0
        else 0.0
    )

    summary = {
        "total_questions": len(questions),
        "correct_answers": correct_count,
        "incorrect_answers": incorrect_count,
        "unattempted_questions": unattempted_count,
        "score": round(total_score, 2),
        "max_score": round(max_score, 2),
        "accuracy_percentage": accuracy_pct,
    }
    return summary, category_breakdown, difficulty_breakdown


def _finalize_attempt(
    attempt: WeeklyAptitudeAttempt,
    challenge: WeeklyAptitudeChallenge,
    timed_out: bool = False,
) -> WeeklyAptitudeAttempt:
    """Grade all persisted answers for an attempt and lock its submission status."""
    questions = (
        WeeklyAptitudeQuestion.query.filter_by(challenge_id=challenge.challenge_id)
        .order_by(WeeklyAptitudeQuestion.question_order.asc())
        .all()
    )
    existing_answers = WeeklyAptitudeAnswer.query.filter_by(
        attempt_id=attempt.attempt_id
    ).all()
    answers_by_qid = {int(a.question_id): a for a in existing_answers}

    # Ensure every question has an answer row so grading & analytics are complete
    for q in questions:
        qid = int(q.question_id)
        if qid not in answers_by_qid:
            blank = WeeklyAptitudeAnswer(
                attempt_id=attempt.attempt_id,
                question_id=qid,
                selected_option=None,
                marked_for_review=False,
                is_correct=False,
                marks_awarded=0.0,
            )
            db.session.add(blank)
            answers_by_qid[qid] = blank

    summary, cat_breakdown, diff_breakdown = _compute_breakdowns_and_grade(
        questions, answers_by_qid
    )

    now = utcnow_naive()
    max_limit_seconds = int(challenge.time_limit_minutes) * 60
    elapsed = max(1, int((now - attempt.started_at).total_seconds()))
    if timed_out or now >= attempt.expires_at:
        attempt.status = "timed_out"
        attempt.time_taken_seconds = min(elapsed, max_limit_seconds)
    else:
        attempt.status = "submitted"
        attempt.time_taken_seconds = min(elapsed, max_limit_seconds)

    attempt.submitted_at = now
    attempt.total_questions = summary["total_questions"]
    attempt.correct_answers = summary["correct_answers"]
    attempt.incorrect_answers = summary["incorrect_answers"]
    attempt.unattempted_questions = summary["unattempted_questions"]
    attempt.score = summary["score"]
    attempt.max_score = summary["max_score"]
    attempt.accuracy_percentage = summary["accuracy_percentage"]
    attempt.category_breakdown = cat_breakdown
    attempt.difficulty_breakdown = diff_breakdown

    db.session.commit()
    return attempt


def _sync_expired_attempt_if_needed(
    attempt: WeeklyAptitudeAttempt | None,
    challenge: WeeklyAptitudeChallenge,
) -> WeeklyAptitudeAttempt | None:
    if attempt is None or attempt.status != "in_progress":
        return attempt
    if utcnow_naive() > attempt.expires_at:
        return _finalize_attempt(attempt, challenge, timed_out=True)
    return attempt


def _build_availability_status(attempt: WeeklyAptitudeAttempt | None) -> str:
    if attempt is None:
        return "available"
    if attempt.status == "in_progress":
        return "in_progress"
    return "completed"


def get_current_weekly_challenge(student_id: int) -> dict:
    """Ensure and return the current week's shared challenge plus student's status."""
    _ensure_active_student(student_id)
    challenge, _created = ensure_challenge_for_week(date.today())

    attempt = WeeklyAptitudeAttempt.query.filter_by(
        challenge_id=challenge.challenge_id,
        student_id=student_id,
    ).first()
    attempt = _sync_expired_attempt_if_needed(attempt, challenge)

    payload = challenge.to_dict()
    payload["availability_status"] = _build_availability_status(attempt)
    payload["attempt"] = attempt.to_dict() if attempt is not None else None
    return payload


def get_weekly_challenge_detail(student_id: int, challenge_id: int) -> dict:
    """Return challenge metadata and the student's attempt status (without revealing answers)."""
    _ensure_active_student(student_id)
    challenge = _get_challenge_or_404(challenge_id)

    attempt = WeeklyAptitudeAttempt.query.filter_by(
        challenge_id=challenge.challenge_id,
        student_id=student_id,
    ).first()
    attempt = _sync_expired_attempt_if_needed(attempt, challenge)

    payload = challenge.to_dict()
    payload["availability_status"] = _build_availability_status(attempt)
    payload["attempt"] = attempt.to_dict() if attempt is not None else None
    return payload


def start_or_resume_weekly_challenge(student_id: int, challenge_id: int) -> dict:
    """Start a fresh timed attempt or resume an existing in-progress attempt."""
    _ensure_active_student(student_id)
    challenge = _get_challenge_or_404(challenge_id)

    attempt = WeeklyAptitudeAttempt.query.filter_by(
        challenge_id=challenge.challenge_id,
        student_id=student_id,
    ).first()
    attempt = _sync_expired_attempt_if_needed(attempt, challenge)

    if attempt is not None and attempt.status != "in_progress":
        raise ServiceError(
            "You have already completed this week's aptitude challenge",
            status_code=409,
        )

    if attempt is None:
        now = utcnow_naive()
        expires = now + timedelta(minutes=int(challenge.time_limit_minutes))
        attempt = WeeklyAptitudeAttempt(
            challenge_id=challenge.challenge_id,
            student_id=student_id,
            status="in_progress",
            started_at=now,
            expires_at=expires,
            total_questions=int(challenge.total_questions),
            max_score=float(challenge.total_marks),
        )
        try:
            db.session.add(attempt)
            db.session.commit()
        except IntegrityError:
            db.session.rollback()
            attempt = WeeklyAptitudeAttempt.query.filter_by(
                challenge_id=challenge.challenge_id,
                student_id=student_id,
            ).first()
            if attempt is None:
                raise
            if attempt.status != "in_progress":
                raise ServiceError(
                    "You have already completed this week's aptitude challenge",
                    status_code=409,
                )

    questions = (
        WeeklyAptitudeQuestion.query.filter_by(challenge_id=challenge.challenge_id)
        .order_by(WeeklyAptitudeQuestion.question_order.asc())
        .all()
    )
    saved_rows = WeeklyAptitudeAnswer.query.filter_by(
        attempt_id=attempt.attempt_id
    ).all()
    saved_map = {int(row.question_id): row for row in saved_rows}

    serialized_questions = []
    for q in questions:
        q_dict = q.to_test_dict()
        saved = saved_map.get(int(q.question_id))
        q_dict["selected_option"] = saved.selected_option if saved else None
        q_dict["marked_for_review"] = bool(saved.marked_for_review) if saved else False
        serialized_questions.append(q_dict)

    return {
        "challenge": challenge.to_dict(),
        "attempt": attempt.to_dict(),
        "questions": serialized_questions,
    }


def _apply_answer_updates(
    attempt: WeeklyAptitudeAttempt,
    challenge: WeeklyAptitudeChallenge,
    answers_input: list,
) -> None:
    """Validate and persist selected_option / marked_for_review updates for an attempt."""
    if not isinstance(answers_input, list):
        raise ServiceError(
            "Validation failed",
            status_code=400,
            errors={"answers": "answers must be a list"},
        )

    valid_qids = {
        int(row[0])
        for row in WeeklyAptitudeQuestion.query.with_entities(
            WeeklyAptitudeQuestion.question_id
        )
        .filter_by(challenge_id=challenge.challenge_id)
        .all()
    }
    existing_map = {
        int(row.question_id): row
        for row in WeeklyAptitudeAnswer.query.filter_by(
            attempt_id=attempt.attempt_id
        ).all()
    }

    for entry in answers_input:
        if not isinstance(entry, dict):
            raise ServiceError(
                "Validation failed",
                status_code=400,
                errors={"answers": "Each answer item must be an object"},
            )
        raw_qid = entry.get("question_id")
        try:
            qid = int(raw_qid)
        except (TypeError, ValueError):
            raise ServiceError(
                "Validation failed",
                status_code=400,
                errors={"answers": "Invalid question_id"},
            )
        if qid not in valid_qids:
            raise ServiceError(
                "Validation failed",
                status_code=400,
                errors={"answers": f"Question {qid} does not belong to this challenge"},
            )

        selected = entry.get("selected_option")
        if selected is not None:
            if not isinstance(selected, str) or selected.strip().upper() not in CHALLENGE_OPTION_KEYS:
                raise ServiceError(
                    "Validation failed",
                    status_code=400,
                    errors={"answers": "selected_option must be A, B, C, D, or null"},
                )
            selected = selected.strip().upper()

        marked = bool(entry.get("marked_for_review", False))

        ans_row = existing_map.get(qid)
        if ans_row is None:
            ans_row = WeeklyAptitudeAnswer(
                attempt_id=attempt.attempt_id,
                question_id=qid,
                selected_option=selected,
                marked_for_review=marked,
            )
            db.session.add(ans_row)
            existing_map[qid] = ans_row
        else:
            if "selected_option" in entry:
                ans_row.selected_option = selected
            if "marked_for_review" in entry:
                ans_row.marked_for_review = marked


def save_attempt_progress(student_id: int, attempt_id: int, body: dict) -> dict:
    """Persist in-progress selections and review flags safely without grading."""
    _ensure_active_student(student_id)
    attempt = _get_owned_attempt(student_id, attempt_id)
    challenge = _get_challenge_or_404(int(attempt.challenge_id))

    if attempt.status != "in_progress":
        raise ServiceError("Attempt has already been submitted", status_code=409)

    if utcnow_naive() > attempt.expires_at:
        _finalize_attempt(attempt, challenge, timed_out=True)
        raise ServiceError(
            "Time expired; attempt has been auto-submitted",
            status_code=409,
        )

    if "answers" in body:
        _apply_answer_updates(attempt, challenge, body.get("answers", []))
        db.session.commit()

    return {
        "attempt_id": int(attempt.attempt_id),
        "remaining_seconds": attempt.remaining_seconds(),
        "saved_count": WeeklyAptitudeAnswer.query.filter(
            WeeklyAptitudeAnswer.attempt_id == attempt.attempt_id,
            WeeklyAptitudeAnswer.selected_option.isnot(None),
        ).count(),
    }


def submit_weekly_challenge(student_id: int, challenge_id: int, body: dict) -> dict:
    """Submit and grade an active weekly aptitude challenge attempt server-side."""
    _ensure_active_student(student_id)
    challenge = _get_challenge_or_404(challenge_id)

    attempt_id_param = body.get("attempt_id")
    if attempt_id_param is not None:
        try:
            parsed_attempt_id = int(attempt_id_param)
        except (TypeError, ValueError):
            raise ServiceError("Invalid attempt_id", status_code=400)
        attempt = _get_owned_attempt(student_id, parsed_attempt_id)
        if int(attempt.challenge_id) != int(challenge.challenge_id):
            raise ServiceError("Attempt does not belong to this challenge", status_code=400)
    else:
        attempt = WeeklyAptitudeAttempt.query.filter_by(
            challenge_id=challenge.challenge_id,
            student_id=student_id,
        ).first()
        if attempt is None:
            raise ServiceError("No active attempt found for this challenge", status_code=404)

    if attempt.status != "in_progress":
        raise ServiceError(
            "This weekly challenge attempt has already been submitted",
            status_code=409,
        )

    if "answers" in body and body.get("answers") is not None:
        _apply_answer_updates(attempt, challenge, body.get("answers"))
        db.session.flush()

    timed_out = bool(body.get("timed_out", False))
    _finalize_attempt(attempt, challenge, timed_out=timed_out)
    return get_attempt_results(student_id, int(attempt.attempt_id))


def _summarize_strengths_and_weaknesses(category_breakdown: list[dict]) -> dict:
    if not category_breakdown:
        return {
            "strong_categories": [],
            "weak_categories": [],
            "strongest_category": None,
            "weakest_category": None,
        }
    strong = [c["category"] for c in category_breakdown if c["accuracy_percentage"] >= 70.0]
    weak = [c["category"] for c in category_breakdown if c["accuracy_percentage"] < 70.0]
    strongest = max(category_breakdown, key=lambda c: (c["accuracy_percentage"], c["score"]))
    weakest = min(category_breakdown, key=lambda c: (c["accuracy_percentage"], c["score"]))
    return {
        "strong_categories": strong,
        "weak_categories": weak,
        "strongest_category": strongest["category"],
        "weakest_category": weakest["category"],
    }


def get_attempt_results(student_id: int, attempt_id: int) -> dict:
    """Return full graded results and question-by-question answer review to the attempt owner."""
    _ensure_active_student(student_id)
    attempt = _get_owned_attempt(student_id, attempt_id)
    challenge = _get_challenge_or_404(int(attempt.challenge_id))
    attempt = _sync_expired_attempt_if_needed(attempt, challenge)

    if attempt.status == "in_progress":
        raise ServiceError(
            "Results and answers are unavailable until the test is submitted",
            status_code=400,
        )

    questions = (
        WeeklyAptitudeQuestion.query.filter_by(challenge_id=challenge.challenge_id)
        .order_by(WeeklyAptitudeQuestion.question_order.asc())
        .all()
    )
    answers_by_qid = {
        int(a.question_id): a
        for a in WeeklyAptitudeAnswer.query.filter_by(attempt_id=attempt.attempt_id).all()
    }

    review_items = []
    for q in questions:
        item = q.to_review_dict()
        ans = answers_by_qid.get(int(q.question_id))
        selected = ans.selected_option if ans else None
        item.update(
            {
                "selected_option": selected,
                "marked_for_review": bool(ans.marked_for_review) if ans else False,
                "is_correct": bool(ans.is_correct) if ans else False,
                "marks_awarded": float(ans.marks_awarded) if ans else 0.0,
            }
        )
        review_items.append(item)

    cat_breakdown = attempt.category_breakdown or []
    summary_insights = _summarize_strengths_and_weaknesses(cat_breakdown)

    return {
        "challenge": challenge.to_dict(),
        "attempt": attempt.to_dict(),
        "performance_summary": summary_insights,
        "category_breakdown": cat_breakdown,
        "difficulty_breakdown": attempt.difficulty_breakdown or [],
        "answer_review": review_items,
    }


def get_weekly_challenge_history(student_id: int) -> dict:
    """Return past weekly challenge attempts and score trend for the authenticated student."""
    _ensure_active_student(student_id)

    attempts = (
        WeeklyAptitudeAttempt.query.filter(
            WeeklyAptitudeAttempt.student_id == student_id,
            WeeklyAptitudeAttempt.status.in_(("submitted", "timed_out")),
        )
        .order_by(WeeklyAptitudeAttempt.submitted_at.desc(), WeeklyAptitudeAttempt.attempt_id.desc())
        .all()
    )

    challenge_ids = list({int(a.challenge_id) for a in attempts})
    challenges_by_id = (
        {
            int(c.challenge_id): c
            for c in WeeklyAptitudeChallenge.query.filter(
                WeeklyAptitudeChallenge.challenge_id.in_(challenge_ids)
            ).all()
        }
        if challenge_ids
        else {}
    )

    history_rows = []
    for attempt in attempts:
        ch = challenges_by_id.get(int(attempt.challenge_id))
        history_rows.append(
            {
                "attempt_id": int(attempt.attempt_id),
                "challenge_id": int(attempt.challenge_id),
                "week_key": ch.week_key if ch else "",
                "week_start_date": ch.week_start_date.isoformat() if ch else "",
                "week_end_date": ch.week_end_date.isoformat() if ch else "",
                "title": ch.title if ch else "Weekly Aptitude Challenge",
                "test_date": (
                    attempt.submitted_at.date().isoformat()
                    if attempt.submitted_at
                    else attempt.started_at.date().isoformat()
                ),
                "score": float(attempt.score),
                "max_score": float(attempt.max_score),
                "accuracy_percentage": float(attempt.accuracy_percentage),
                "correct_answers": int(attempt.correct_answers),
                "incorrect_answers": int(attempt.incorrect_answers),
                "unattempted_questions": int(attempt.unattempted_questions),
                "time_taken_seconds": int(attempt.time_taken_seconds),
                "status": attempt.status,
                "performance_status": attempt.performance_status(),
            }
        )

    trend = [
        {
            "week_key": row["week_key"],
            "test_date": row["test_date"],
            "score": row["score"],
            "max_score": row["max_score"],
            "accuracy_percentage": row["accuracy_percentage"],
        }
        for row in reversed(history_rows)
    ]

    total_attempts = len(history_rows)
    avg_score = (
        round(sum(r["score"] for r in history_rows) / total_attempts, 2)
        if total_attempts > 0
        else 0.0
    )
    avg_accuracy = (
        round(sum(r["accuracy_percentage"] for r in history_rows) / total_attempts, 2)
        if total_attempts > 0
        else 0.0
    )
    best_score = max((r["score"] for r in history_rows), default=0.0)

    return {
        "summary": {
            "total_completed": total_attempts,
            "average_score": avg_score,
            "average_accuracy": avg_accuracy,
            "best_score": best_score,
        },
        "items": history_rows,
        "trend": trend,
    }
