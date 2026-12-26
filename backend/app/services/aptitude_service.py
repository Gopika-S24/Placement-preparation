from collections import defaultdict
from datetime import date, timedelta
import math

from app.extensions import db
from app.models.aptitude_test import APTITUDE_CATEGORIES, AptitudeTest
from app.models.weekly_aptitude import WeeklyAptitudeAttempt
from app.services.auth_service import ServiceError
from app.services.dsa_service import _ensure_active_student


def _get_owned_test(student_id: int, test_id: int) -> AptitudeTest:
    test = db.session.get(AptitudeTest, test_id)
    if test is None:
        raise ServiceError("Aptitude test not found", status_code=404)
    if int(test.student_id) != student_id:
        raise ServiceError(
            "You do not have permission to access this resource", status_code=403
        )
    return test


def create_aptitude_test(student_id: int, cleaned_data: dict) -> dict:
    """Create an aptitude test record owned by the authenticated student."""
    _ensure_active_student(student_id)
    data = dict(cleaned_data)
    data.pop("_unattempted_questions", None)

    test = AptitudeTest(student_id=student_id, **data)
    db.session.add(test)
    db.session.commit()
    return test.to_dict()


def list_aptitude_tests(student_id: int, params: dict) -> tuple[list[dict], dict]:
    """List, filter, search, sort, and paginate aptitude tests for the authenticated student."""
    _ensure_active_student(student_id)

    query = AptitudeTest.query.filter(AptitudeTest.student_id == student_id)

    if "category" in params:
        query = query.filter(AptitudeTest.category == params["category"])

    if "start_date" in params:
        query = query.filter(AptitudeTest.test_date >= params["start_date"])

    if "end_date" in params:
        query = query.filter(AptitudeTest.test_date <= params["end_date"])

    if "search" in params:
        query = query.filter(AptitudeTest.category.ilike(f"%{params['search']}%"))

    sort_by = params["sort_by"]
    if sort_by == "score":
        sort_col = AptitudeTest.score
    elif sort_by == "created_at":
        sort_col = AptitudeTest.created_at
    else:
        sort_col = AptitudeTest.test_date

    ordered_col = sort_col.asc() if params["sort_order"] == "asc" else sort_col.desc()
    tiebreaker = (
        AptitudeTest.test_id.asc()
        if params["sort_order"] == "asc"
        else AptitudeTest.test_id.desc()
    )
    query = query.order_by(ordered_col, tiebreaker)

    page = params["page"]
    per_page = params["per_page"]
    total_items = query.count()
    total_pages = math.ceil(total_items / per_page) if total_items > 0 else 0

    rows = query.offset((page - 1) * per_page).limit(per_page).all()
    meta = {
        "page": page,
        "per_page": per_page,
        "total_items": total_items,
        "total_pages": total_pages,
        "has_next": page < total_pages,
        "has_prev": page > 1 and total_pages > 0,
    }
    return [row.to_dict() for row in rows], meta


def get_aptitude_test(student_id: int, test_id: int) -> dict:
    """Retrieve a single aptitude test owned by the authenticated student."""
    _ensure_active_student(student_id)
    test = _get_owned_test(student_id, test_id)
    return test.to_dict()


def update_aptitude_test(student_id: int, test_id: int, cleaned_data: dict) -> dict:
    """Update an aptitude test owned by the authenticated student and re-validate totals."""
    _ensure_active_student(student_id)
    test = _get_owned_test(student_id, test_id)

    if not cleaned_data:
        raise ServiceError("At least one valid field must be provided", status_code=400)

    data = dict(cleaned_data)
    unattempted_override = data.pop("_unattempted_questions", None)

    next_total = data.get("total_questions", int(test.total_questions))
    next_correct = data.get("correct_answers", int(test.correct_answers))
    next_incorrect = data.get("incorrect_answers", int(test.incorrect_answers))

    if next_correct + next_incorrect > next_total:
        raise ServiceError(
            "Validation failed",
            status_code=400,
            errors={
                "correct_answers": "correct_answers + incorrect_answers cannot exceed total_questions"
            },
        )

    if unattempted_override is not None and (
        next_correct + next_incorrect + unattempted_override != next_total
    ):
        raise ServiceError(
            "Validation failed",
            status_code=400,
            errors={
                "unattempted_questions": "correct_answers + incorrect_answers + unattempted_questions must equal total_questions"
            },
        )

    for key, value in data.items():
        setattr(test, key, value)

    db.session.commit()
    return test.to_dict()


def delete_aptitude_test(student_id: int, test_id: int) -> None:
    """Delete an aptitude test owned by the authenticated student."""
    _ensure_active_student(student_id)
    test = _get_owned_test(student_id, test_id)
    db.session.delete(test)
    db.session.commit()


def _build_empty_category_perf() -> dict:
    return {
        "tests_count": 0,
        "total_questions": 0,
        "total_questions_attempted": 0,
        "total_correct": 0,
        "total_incorrect": 0,
        "accuracy_percentage": 0.0,
        "average_score": 0.0,
        "highest_score": 0.0,
    }


def get_aptitude_analytics(student_id: int) -> dict:
    """Compute real-time aptitude analytics from the student's MySQL records."""
    _ensure_active_student(student_id)

    tests = (
        AptitudeTest.query.filter_by(student_id=student_id)
        .order_by(AptitudeTest.test_date.asc(), AptitudeTest.test_id.asc())
        .all()
    )
    weekly_attempts = (
        WeeklyAptitudeAttempt.query.filter(
            WeeklyAptitudeAttempt.student_id == student_id,
            WeeklyAptitudeAttempt.status.in_(("submitted", "timed_out")),
        )
        .order_by(
            WeeklyAptitudeAttempt.submitted_at.asc(),
            WeeklyAptitudeAttempt.attempt_id.asc(),
        )
        .all()
    )

    manual_total_tests = len(tests)
    weekly_total_challenges = len(weekly_attempts)
    total_tests = manual_total_tests + weekly_total_challenges
    category_performance = {
        cat: _build_empty_category_perf() for cat in APTITUDE_CATEGORIES
    }
    cat_score_sums: dict[str, float] = defaultdict(float)

    total_questions = 0
    total_attempted = 0
    total_correct = 0
    total_incorrect = 0
    total_score = 0.0
    highest_score = 0.0
    total_time = 0

    manual_attempted = 0
    manual_correct = 0
    weekly_attempted = 0
    weekly_correct = 0
    weekly_score_sum = 0.0
    weekly_highest_score = 0.0

    weekly_buckets: dict[date, dict[str, int]] = defaultdict(
        lambda: {"tests_count": 0, "attempted": 0, "correct": 0}
    )
    monthly_buckets: dict[str, dict[str, int]] = defaultdict(
        lambda: {"tests_count": 0, "attempted": 0, "correct": 0}
    )

    for test in tests:
        q_total = int(test.total_questions)
        q_correct = int(test.correct_answers)
        q_incorrect = int(test.incorrect_answers)
        q_attempted = q_correct + q_incorrect
        score_val = float(test.score)
        time_val = int(test.time_taken)

        manual_attempted += q_attempted
        manual_correct += q_correct
        total_questions += q_total
        total_attempted += q_attempted
        total_correct += q_correct
        total_incorrect += q_incorrect
        total_score += score_val
        total_time += time_val
        if score_val > highest_score:
            highest_score = score_val

        cat_entry = category_performance[test.category]
        cat_entry["tests_count"] += 1
        cat_entry["total_questions"] += q_total
        cat_entry["total_questions_attempted"] += q_attempted
        cat_entry["total_correct"] += q_correct
        cat_entry["total_incorrect"] += q_incorrect
        cat_score_sums[test.category] += score_val
        if score_val > cat_entry["highest_score"]:
            cat_entry["highest_score"] = round(score_val, 2)

        wk_start = test.test_date - timedelta(days=test.test_date.weekday())
        weekly_buckets[wk_start]["tests_count"] += 1
        weekly_buckets[wk_start]["attempted"] += q_attempted
        weekly_buckets[wk_start]["correct"] += q_correct

        mo_key = test.test_date.strftime("%Y-%m")
        monthly_buckets[mo_key]["tests_count"] += 1
        monthly_buckets[mo_key]["attempted"] += q_attempted
        monthly_buckets[mo_key]["correct"] += q_correct

    # Integration rule: completed weekly challenges contribute per-category accuracy,
    # overall accuracy, and practice activity without duplicating rows in aptitude_tests.
    for attempt in weekly_attempts:
        w_total = int(attempt.total_questions or 0)
        w_correct = int(attempt.correct_answers or 0)
        w_incorrect = int(attempt.incorrect_answers or 0)
        w_attempted = w_correct + w_incorrect
        w_score = float(attempt.score or 0.0)
        w_time_mins = max(1, round(int(attempt.time_taken_seconds or 0) / 60)) if w_total > 0 else 0

        weekly_attempted += w_attempted
        weekly_correct += w_correct
        weekly_score_sum += w_score
        if w_score > weekly_highest_score:
            weekly_highest_score = w_score

        total_questions += w_total
        total_attempted += w_attempted
        total_correct += w_correct
        total_incorrect += w_incorrect
        total_score += w_score
        total_time += w_time_mins
        if w_score > highest_score:
            highest_score = w_score

        for cat_item in attempt.category_breakdown or []:
            cat_name = cat_item.get("category")
            if cat_name not in category_performance:
                continue
            cat_entry = category_performance[cat_name]
            c_total = int(cat_item.get("total", 0))
            c_correct = int(cat_item.get("correct", 0))
            c_incorrect = int(cat_item.get("incorrect", 0))
            c_attempted = c_correct + c_incorrect
            c_score = float(cat_item.get("score", 0.0))

            cat_entry["tests_count"] += 1
            cat_entry["total_questions"] += c_total
            cat_entry["total_questions_attempted"] += c_attempted
            cat_entry["total_correct"] += c_correct
            cat_entry["total_incorrect"] += c_incorrect
            cat_score_sums[cat_name] += c_score
            if c_score > cat_entry["highest_score"]:
                cat_entry["highest_score"] = round(c_score, 2)

        attempt_date = (
            attempt.submitted_at.date()
            if attempt.submitted_at
            else attempt.started_at.date()
        )
        wk_start = attempt_date - timedelta(days=attempt_date.weekday())
        weekly_buckets[wk_start]["tests_count"] += 1
        weekly_buckets[wk_start]["attempted"] += w_attempted
        weekly_buckets[wk_start]["correct"] += w_correct

        mo_key = attempt_date.strftime("%Y-%m")
        monthly_buckets[mo_key]["tests_count"] += 1
        monthly_buckets[mo_key]["attempted"] += w_attempted
        monthly_buckets[mo_key]["correct"] += w_correct

    by_category = []
    for cat in APTITUDE_CATEGORIES:
        entry = category_performance[cat]
        cnt = entry["tests_count"]
        if cnt > 0:
            att = entry["total_questions_attempted"]
            entry["accuracy_percentage"] = (
                round((entry["total_correct"] / att) * 100.0, 2) if att > 0 else 0.0
            )
            entry["average_score"] = round(cat_score_sums[cat] / cnt, 2)
            by_category.append(
                {
                    "category": cat,
                    "tests_count": cnt,
                    "total_questions_attempted": att,
                    "total_correct": entry["total_correct"],
                    "accuracy_percentage": entry["accuracy_percentage"],
                    "average_score": entry["average_score"],
                }
            )

    by_category.sort(key=lambda item: (-item["tests_count"], item["category"]))

    overall_accuracy = (
        round((total_correct / total_attempted) * 100.0, 2)
        if total_attempted > 0
        else 0.0
    )
    average_score = round(total_score / total_tests, 2) if total_tests > 0 else 0.0
    average_time = round(total_time / total_tests, 2) if total_tests > 0 else 0.0

    today = date.today()
    current_week_start = today - timedelta(days=today.weekday())
    weekly_activity = []
    for offset in range(7, -1, -1):
        wk_start = current_week_start - timedelta(weeks=offset)
        iso_year, iso_week, _ = wk_start.isocalendar()
        b = weekly_buckets[wk_start]
        wk_acc = (
            round((b["correct"] / b["attempted"]) * 100.0, 2)
            if b["attempted"] > 0
            else 0.0
        )
        weekly_activity.append(
            {
                "week": f"{iso_year}-W{iso_week:02d}",
                "week_start": wk_start.isoformat(),
                "tests_count": b["tests_count"],
                "questions_attempted": b["attempted"],
                "accuracy_percentage": wk_acc,
            }
        )

    total_months = today.year * 12 + (today.month - 1)
    monthly_activity = []
    for offset in range(5, -1, -1):
        yr, mo_zero = divmod(total_months - offset, 12)
        mo_key = f"{yr:04d}-{mo_zero + 1:02d}"
        b = monthly_buckets[mo_key]
        mo_acc = (
            round((b["correct"] / b["attempted"]) * 100.0, 2)
            if b["attempted"] > 0
            else 0.0
        )
        monthly_activity.append(
            {
                "month": mo_key,
                "tests_count": b["tests_count"],
                "questions_attempted": b["attempted"],
                "accuracy_percentage": mo_acc,
            }
        )

    recent_tests = [item.to_dict() for item in reversed(tests[-5:])]

    if by_category:
        weakest = min(
            by_category, key=lambda item: (item["accuracy_percentage"], item["category"])
        )
        low_accuracy_categories = sorted(
            [
                {
                    "category": item["category"],
                    "accuracy_percentage": item["accuracy_percentage"],
                    "tests_count": item["tests_count"],
                }
                for item in by_category
                if item["accuracy_percentage"] < 70.0
            ],
            key=lambda item: (item["accuracy_percentage"], item["category"]),
        )
        areas_requiring_improvement = {
            "weakest_category": weakest["category"],
            "weakest_accuracy_percentage": weakest["accuracy_percentage"],
            "low_accuracy_categories": low_accuracy_categories,
        }
    else:
        areas_requiring_improvement = {
            "weakest_category": None,
            "weakest_accuracy_percentage": 0.0,
            "low_accuracy_categories": [],
        }

    manual_acc = (
        round((manual_correct / manual_attempted) * 100.0, 2)
        if manual_attempted > 0
        else 0.0
    )
    weekly_acc = (
        round((weekly_correct / weekly_attempted) * 100.0, 2)
        if weekly_attempted > 0
        else 0.0
    )
    weekly_avg_score = (
        round(weekly_score_sum / weekly_total_challenges, 2)
        if weekly_total_challenges > 0
        else 0.0
    )

    return {
        "total_tests": total_tests,
        "total_questions": total_questions,
        "total_questions_attempted": total_attempted,
        "total_correct": total_correct,
        "total_incorrect": total_incorrect,
        "total_unattempted": max(total_questions - total_attempted, 0),
        "overall_accuracy_percentage": overall_accuracy,
        "average_score": average_score,
        "highest_score": round(highest_score, 2),
        "average_time_taken_minutes": average_time,
        "by_category": by_category,
        "category_performance": category_performance,
        "weekly_activity": weekly_activity,
        "monthly_activity": monthly_activity,
        "recent_tests": recent_tests,
        "areas_requiring_improvement": areas_requiring_improvement,
        "source_breakdown": {
            "manual_tests": {
                "count": manual_total_tests,
                "questions_attempted": manual_attempted,
                "correct_answers": manual_correct,
                "accuracy_percentage": manual_acc,
            },
            "weekly_challenges": {
                "count": weekly_total_challenges,
                "questions_attempted": weekly_attempted,
                "correct_answers": weekly_correct,
                "accuracy_percentage": weekly_acc,
                "average_score": weekly_avg_score,
                "highest_score": round(weekly_highest_score, 2),
            },
            "integration_rule": (
                "Completed weekly challenges contribute question-level accuracy, "
                "category accuracy, and practice cadence to combined analytics "
                "while remaining tracked separately from manually logged tests."
            ),
        },
    }
