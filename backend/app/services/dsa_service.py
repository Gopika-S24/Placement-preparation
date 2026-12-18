from collections import defaultdict
from datetime import date, timedelta
import math

from sqlalchemy import case, func

from app.extensions import db
from app.models.dsa_problem import (
    DSA_DIFFICULTIES,
    DSA_STATUSES,
    DSAProblem,
)
from app.models.student import Student
from app.services.auth_service import ServiceError


def _ensure_active_student(student_id: int) -> Student:
    student = db.session.get(Student, student_id)
    if student is None or not student.is_active:
        raise ServiceError("Authenticated student not found or inactive", status_code=401)
    return student


def _check_duplicate_problem(
    student_id: int, title: str, platform: str, exclude_problem_id: int | None = None
) -> None:
    query = DSAProblem.query.filter(
        DSAProblem.student_id == student_id,
        func.lower(DSAProblem.title) == title.lower(),
        DSAProblem.platform == platform,
    )
    if exclude_problem_id is not None:
        query = query.filter(DSAProblem.problem_id != exclude_problem_id)
    if query.first() is not None:
        raise ServiceError(
            "A DSA problem with this title and platform already exists",
            status_code=409,
            errors={"title": "Duplicate problem for the selected platform"},
        )


def _get_owned_problem(student_id: int, problem_id: int) -> DSAProblem:
    problem = DSAProblem.query.filter_by(
        problem_id=problem_id, student_id=student_id
    ).first()
    if problem is None:
        raise ServiceError("DSA problem not found", status_code=404)
    return problem


def create_dsa_problem(student_id: int, cleaned_data: dict) -> dict:
    """Create a DSA problem entry owned by the authenticated student."""
    _ensure_active_student(student_id)
    _check_duplicate_problem(student_id, cleaned_data["title"], cleaned_data["platform"])

    problem = DSAProblem(student_id=student_id, **cleaned_data)
    db.session.add(problem)
    db.session.commit()
    return problem.to_dict()


def list_dsa_problems(student_id: int, params: dict) -> tuple[list[dict], dict]:
    """List, filter, sort, and paginate DSA problems for the authenticated student."""
    _ensure_active_student(student_id)

    query = DSAProblem.query.filter(DSAProblem.student_id == student_id)

    for exact_field in ("platform", "difficulty", "topic", "solving_status"):
        if exact_field in params:
            query = query.filter(getattr(DSAProblem, exact_field) == params[exact_field])

    if "start_date" in params:
        query = query.filter(DSAProblem.solving_date >= params["start_date"])
    if "end_date" in params:
        query = query.filter(DSAProblem.solving_date <= params["end_date"])
    if "search" in params:
        query = query.filter(DSAProblem.title.ilike(f"%{params['search']}%"))

    sort_by = params["sort_by"]
    sort_order = params["sort_order"]

    if sort_by == "difficulty":
        sort_expr = case(
            (DSAProblem.difficulty == "Easy", 1),
            (DSAProblem.difficulty == "Medium", 2),
            (DSAProblem.difficulty == "Hard", 3),
            else_=4,
        )
    elif sort_by == "created_at":
        sort_expr = DSAProblem.created_at
    else:
        sort_expr = DSAProblem.solving_date

    ordered_col = sort_expr.asc() if sort_order == "asc" else sort_expr.desc()
    tiebreaker = (
        DSAProblem.problem_id.asc()
        if sort_order == "asc"
        else DSAProblem.problem_id.desc()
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


def get_dsa_problem(student_id: int, problem_id: int) -> dict:
    """Retrieve a single DSA problem owned by the authenticated student."""
    _ensure_active_student(student_id)
    problem = _get_owned_problem(student_id, problem_id)
    return problem.to_dict()


def update_dsa_problem(student_id: int, problem_id: int, cleaned_data: dict) -> dict:
    """Update a DSA problem owned by the authenticated student."""
    _ensure_active_student(student_id)
    problem = _get_owned_problem(student_id, problem_id)

    if not cleaned_data:
        raise ServiceError("At least one valid field must be provided", status_code=400)

    next_title = cleaned_data.get("title", problem.title)
    next_platform = cleaned_data.get("platform", problem.platform)
    _check_duplicate_problem(
        student_id, next_title, next_platform, exclude_problem_id=problem.problem_id
    )

    for key, value in cleaned_data.items():
        setattr(problem, key, value)

    db.session.commit()
    return problem.to_dict()


def delete_dsa_problem(student_id: int, problem_id: int) -> None:
    """Delete a DSA problem owned by the authenticated student."""
    _ensure_active_student(student_id)
    problem = _get_owned_problem(student_id, problem_id)
    db.session.delete(problem)
    db.session.commit()


def get_dsa_analytics(student_id: int) -> dict:
    """Compute real-time DSA analytics from the student's MySQL records."""
    _ensure_active_student(student_id)

    problems = (
        DSAProblem.query.filter_by(student_id=student_id)
        .order_by(DSAProblem.solving_date.desc(), DSAProblem.problem_id.desc())
        .all()
    )

    total_problems = len(problems)
    by_difficulty = {diff: 0 for diff in DSA_DIFFICULTIES}
    solved_by_difficulty = {diff: 0 for diff in DSA_DIFFICULTIES}
    by_status = {status: 0 for status in DSA_STATUSES}
    topic_stats: dict[str, dict[str, int]] = defaultdict(lambda: {"total": 0, "solved": 0})
    platform_stats: dict[str, dict[str, int]] = defaultdict(
        lambda: {"count": 0, "solved": 0}
    )

    weekly_counts: dict[date, int] = defaultdict(int)
    monthly_counts: dict[str, int] = defaultdict(int)
    recent_solved: list[dict] = []

    for prob in problems:
        by_difficulty[prob.difficulty] = by_difficulty.get(prob.difficulty, 0) + 1
        by_status[prob.solving_status] = by_status.get(prob.solving_status, 0) + 1
        topic_stats[prob.topic]["total"] += 1
        platform_stats[prob.platform]["count"] += 1

        if prob.solving_status == "Solved":
            solved_by_difficulty[prob.difficulty] = (
                solved_by_difficulty.get(prob.difficulty, 0) + 1
            )
            topic_stats[prob.topic]["solved"] += 1
            platform_stats[prob.platform]["solved"] += 1

            if len(recent_solved) < 5:
                recent_solved.append(prob.to_dict())

            if prob.solving_date is not None:
                week_start = prob.solving_date - timedelta(
                    days=prob.solving_date.weekday()
                )
                weekly_counts[week_start] += 1
                monthly_counts[prob.solving_date.strftime("%Y-%m")] += 1

    total_solved = by_status["Solved"]
    solving_percentage = (
        round((total_solved / total_problems) * 100, 2) if total_problems > 0 else 0.0
    )

    by_topic = sorted(
        [
            {
                "topic": topic,
                "total": counts["total"],
                "solved": counts["solved"],
                "solving_percentage": (
                    round((counts["solved"] / counts["total"]) * 100, 2)
                    if counts["total"] > 0
                    else 0.0
                ),
            }
            for topic, counts in topic_stats.items()
        ],
        key=lambda item: (-item["total"], item["topic"]),
    )

    by_platform = sorted(
        [
            {
                "platform": platform,
                "count": counts["count"],
                "solved": counts["solved"],
            }
            for platform, counts in platform_stats.items()
        ],
        key=lambda item: (-item["count"], item["platform"]),
    )

    today = date.today()
    current_week_start = today - timedelta(days=today.weekday())
    weekly_activity = []
    for offset in range(7, -1, -1):
        wk_start = current_week_start - timedelta(weeks=offset)
        iso_year, iso_week, _ = wk_start.isocalendar()
        weekly_activity.append(
            {
                "week": f"{iso_year}-W{iso_week:02d}",
                "week_start": wk_start.isoformat(),
                "solved_count": weekly_counts.get(wk_start, 0),
            }
        )

    total_months = today.year * 12 + (today.month - 1)
    monthly_activity = []
    for offset in range(5, -1, -1):
        yr, mo_zero = divmod(total_months - offset, 12)
        month_key = f"{yr:04d}-{mo_zero + 1:02d}"
        monthly_activity.append(
            {
                "month": month_key,
                "solved_count": monthly_counts.get(month_key, 0),
            }
        )

    return {
        "total_problems": total_problems,
        "total_logged": total_problems,
        "total_solved": total_solved,
        "solving_percentage": solving_percentage,
        "by_difficulty": by_difficulty,
        "solved_by_difficulty": solved_by_difficulty,
        "by_status": by_status,
        "by_topic": by_topic,
        "by_platform": by_platform,
        "weekly_activity": weekly_activity,
        "monthly_activity": monthly_activity,
        "recent_solved": recent_solved,
    }
