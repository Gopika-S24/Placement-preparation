from collections import defaultdict
from datetime import date, timedelta
import math

from app.extensions import db
from app.models.goal import GOAL_TYPES, Goal, GoalProgressHistory
from app.services.auth_service import ServiceError
from app.services.dsa_service import _ensure_active_student


def _get_owned_goal(student_id: int, goal_id: int) -> Goal:
    goal = db.session.get(Goal, goal_id)
    if goal is None:
        raise ServiceError("Goal not found", status_code=404)
    if int(goal.student_id) != student_id:
        raise ServiceError(
            "You do not have permission to access this resource", status_code=403
        )
    return goal


def _derive_status_from_progress(current_progress: int, target_value: int) -> str:
    if current_progress >= target_value:
        return "Completed"
    if current_progress > 0:
        return "In Progress"
    return "Not Started"


def create_goal(student_id: int, cleaned_data: dict) -> dict:
    """Create a goal owned by the authenticated student."""
    _ensure_active_student(student_id)
    data = dict(cleaned_data)

    current_progress = data.get("current_progress", 0)
    target_value = data["target_value"]
    if "status" not in data:
        data["status"] = _derive_status_from_progress(current_progress, target_value)
    elif current_progress >= target_value and data["status"] != "Missed":
        data["status"] = "Completed"

    goal = Goal(student_id=student_id, **data)
    db.session.add(goal)
    db.session.commit()
    return goal.to_dict()


def list_goals(student_id: int, params: dict) -> tuple[list[dict], dict]:
    """List, filter, search, sort, and paginate goals for the authenticated student."""
    _ensure_active_student(student_id)

    query = Goal.query.filter(Goal.student_id == student_id)

    if "goal_type" in params:
        query = query.filter(Goal.goal_type == params["goal_type"])

    if "status" in params:
        query = query.filter(Goal.status == params["status"])

    if "deadline" in params:
        query = query.filter(Goal.deadline == params["deadline"])

    if "start_date" in params:
        query = query.filter(Goal.deadline >= params["start_date"])

    if "end_date" in params:
        query = query.filter(Goal.deadline <= params["end_date"])

    if "search" in params:
        query = query.filter(Goal.title.ilike(f"%{params['search']}%"))

    sort_col = Goal.created_at if params["sort_by"] == "created_at" else Goal.deadline
    ordered_col = sort_col.asc() if params["sort_order"] == "asc" else sort_col.desc()
    tiebreaker = (
        Goal.goal_id.asc() if params["sort_order"] == "asc" else Goal.goal_id.desc()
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


def get_goal(student_id: int, goal_id: int) -> dict:
    """Retrieve a single goal with progress history owned by the authenticated student."""
    _ensure_active_student(student_id)
    goal = _get_owned_goal(student_id, goal_id)
    return goal.to_dict(include_history=True)


def update_goal(student_id: int, goal_id: int, cleaned_data: dict) -> dict:
    """Update a goal owned by the authenticated student."""
    _ensure_active_student(student_id)
    goal = _get_owned_goal(student_id, goal_id)

    if not cleaned_data:
        raise ServiceError("At least one valid field must be provided", status_code=400)

    data = dict(cleaned_data)
    next_start = data.get("start_date", goal.start_date)
    next_deadline = data.get("deadline", goal.deadline)
    if next_deadline < next_start:
        raise ServiceError(
            "Validation failed",
            status_code=400,
            errors={"deadline": "deadline must be on or after start_date"},
        )

    next_target = data.get("target_value", int(goal.target_value))
    next_progress = data.get("current_progress", int(goal.current_progress))

    if "status" not in data and (
        "target_value" in data or "current_progress" in data
    ):
        if goal.status != "Missed":
            data["status"] = _derive_status_from_progress(next_progress, next_target)

    for key, value in data.items():
        setattr(goal, key, value)

    db.session.commit()
    return goal.to_dict()


def log_goal_progress(student_id: int, goal_id: int, cleaned_data: dict) -> dict:
    """Log an incremental progress update, sync goal status, and record history."""
    _ensure_active_student(student_id)
    goal = _get_owned_goal(student_id, goal_id)

    increment = cleaned_data["progress_increment"]
    next_progress = int(goal.current_progress) + increment
    if next_progress < 0:
        raise ServiceError(
            "Validation failed",
            status_code=400,
            errors={"progress_increment": "Resulting progress cannot be negative"},
        )

    goal.current_progress = next_progress
    goal.status = _derive_status_from_progress(next_progress, int(goal.target_value))

    entry = GoalProgressHistory(
        goal_id=goal.goal_id,
        student_id=student_id,
        progress_increment=increment,
        progress_value_after=next_progress,
        notes=cleaned_data.get("notes"),
    )
    db.session.add(entry)
    db.session.commit()

    return {
        "goal": goal.to_dict(),
        "progress_entry": entry.to_dict(),
    }


def delete_goal(student_id: int, goal_id: int) -> None:
    """Delete a goal owned by the authenticated student."""
    _ensure_active_student(student_id)
    goal = _get_owned_goal(student_id, goal_id)
    db.session.delete(goal)
    db.session.commit()


def _empty_type_summary(goal_type: str) -> dict:
    return {
        "goal_type": goal_type,
        "total_goals": 0,
        "completed_goals": 0,
        "in_progress_goals": 0,
        "not_started_goals": 0,
        "missed_goals": 0,
        "average_completion_percentage": 0.0,
    }


def get_goal_analytics(student_id: int) -> dict:
    """Compute real-time goal analytics and progress trends from MySQL records."""
    _ensure_active_student(student_id)

    goals = (
        Goal.query.filter_by(student_id=student_id)
        .order_by(Goal.deadline.asc(), Goal.goal_id.asc())
        .all()
    )

    total_goals = len(goals)
    completed_goals = 0
    in_progress_goals = 0
    not_started_goals = 0
    missed_goals = 0
    overdue_goals = 0
    completion_sum = 0.0

    type_summaries = {gt: _empty_type_summary(gt) for gt in GOAL_TYPES}
    type_completion_sums: dict[str, float] = defaultdict(float)

    today = date.today()
    upcoming_deadlines = []

    for g in goals:
        pct = g.compute_completion_percentage()
        completion_sum += pct

        t_sum = type_summaries[g.goal_type]
        t_sum["total_goals"] += 1
        type_completion_sums[g.goal_type] += pct

        if g.status == "Completed":
            completed_goals += 1
            t_sum["completed_goals"] += 1
        elif g.status == "In Progress":
            in_progress_goals += 1
            t_sum["in_progress_goals"] += 1
        elif g.status == "Not Started":
            not_started_goals += 1
            t_sum["not_started_goals"] += 1
        elif g.status == "Missed":
            missed_goals += 1
            t_sum["missed_goals"] += 1

        if g.is_overdue():
            overdue_goals += 1

        if g.status != "Completed" and g.deadline >= today and len(upcoming_deadlines) < 5:
            upcoming_deadlines.append(g.to_dict())

    by_type = []
    for gt in GOAL_TYPES:
        entry = type_summaries[gt]
        if entry["total_goals"] > 0:
            entry["average_completion_percentage"] = round(
                type_completion_sums[gt] / entry["total_goals"], 2
            )
        by_type.append(entry)

    overall_completion = (
        round(completion_sum / total_goals, 2) if total_goals > 0 else 0.0
    )

    # Progress logs for weekly trend and recent updates
    logs = (
        GoalProgressHistory.query.filter_by(student_id=student_id)
        .order_by(GoalProgressHistory.logged_at.desc(), GoalProgressHistory.progress_id.desc())
        .all()
    )
    goal_title_map = {int(g.goal_id): g.title for g in goals}

    weekly_buckets: dict[date, dict[str, int]] = defaultdict(
        lambda: {"progress_logs_count": 0, "net_progress_added": 0}
    )
    for entry in logs:
        log_day = entry.logged_at.date()
        wk_start = log_day - timedelta(days=log_day.weekday())
        weekly_buckets[wk_start]["progress_logs_count"] += 1
        weekly_buckets[wk_start]["net_progress_added"] += int(entry.progress_increment)

    current_week_start = today - timedelta(days=today.weekday())
    completion_trends = []
    for offset in range(7, -1, -1):
        wk_start = current_week_start - timedelta(weeks=offset)
        iso_year, iso_week, _ = wk_start.isocalendar()
        b = weekly_buckets[wk_start]
        completion_trends.append(
            {
                "week": f"{iso_year}-W{iso_week:02d}",
                "week_start": wk_start.isoformat(),
                "progress_logs_count": b["progress_logs_count"],
                "net_progress_added": b["net_progress_added"],
            }
        )

    recent_progress_updates = [
        {
            **entry.to_dict(),
            "goal_title": goal_title_map.get(int(entry.goal_id)),
        }
        for entry in logs[:10]
    ]

    return {
        "total_goals": total_goals,
        "completed_goals": completed_goals,
        "in_progress_goals": in_progress_goals,
        "not_started_goals": not_started_goals,
        "missed_goals": missed_goals,
        "overdue_goals": overdue_goals,
        "overall_completion_percentage": overall_completion,
        "daily_summary": type_summaries["Daily"],
        "weekly_summary": type_summaries["Weekly"],
        "monthly_summary": type_summaries["Monthly"],
        "by_type": by_type,
        "completion_trends": completion_trends,
        "upcoming_deadlines": upcoming_deadlines,
        "recent_progress_updates": recent_progress_updates,
    }
