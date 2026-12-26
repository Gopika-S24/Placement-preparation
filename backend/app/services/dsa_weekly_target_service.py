from datetime import date

from sqlalchemy import func

from app.extensions import db
from app.models.dsa_problem import DSAProblem
from app.models.dsa_weekly_target import DSAWeeklyTarget
from app.services.auth_service import ServiceError
from app.services.dsa_service import _ensure_active_student


def _get_owned_target(student_id: int, target_id: int) -> DSAWeeklyTarget:
    target = db.session.get(DSAWeeklyTarget, target_id)
    if target is None:
        raise ServiceError("Weekly target not found", status_code=404)
    if int(target.student_id) != student_id:
        raise ServiceError(
            "You do not have permission to access this resource", status_code=403
        )
    return target


def _check_duplicate_or_overlapping_target(
    student_id: int,
    topic: str,
    week_start_date: date,
    week_end_date: date,
    exclude_target_id: int | None = None,
) -> None:
    """Prevent duplicate or overlapping targets for the same student, topic, and week."""
    query = DSAWeeklyTarget.query.filter(
        DSAWeeklyTarget.student_id == student_id,
        DSAWeeklyTarget.topic == topic,
        DSAWeeklyTarget.week_start_date <= week_end_date,
        DSAWeeklyTarget.week_end_date >= week_start_date,
    )
    if exclude_target_id is not None:
        query = query.filter(DSAWeeklyTarget.target_id != exclude_target_id)
    if query.first() is not None:
        raise ServiceError(
            f"A weekly target for {topic} already exists in this week range",
            status_code=409,
            errors={"topic": "Duplicate weekly target for this topic and week"},
        )


def _compute_weekly_solved_count(
    student_id: int,
    topic: str,
    week_start_date: date,
    week_end_date: date,
) -> int:
    """Count distinct Solved DSA problems for a topic within [week_start_date, week_end_date]."""
    count = (
        db.session.query(func.count(func.distinct(DSAProblem.problem_id)))
        .filter(
            DSAProblem.student_id == student_id,
            DSAProblem.topic == topic,
            DSAProblem.solving_status == "Solved",
            DSAProblem.solving_date.isnot(None),
            DSAProblem.solving_date >= week_start_date,
            DSAProblem.solving_date <= week_end_date,
        )
        .scalar()
    )
    return int(count or 0)


def _serialize_target_with_progress(target: DSAWeeklyTarget) -> dict:
    solved_count = _compute_weekly_solved_count(
        student_id=int(target.student_id),
        topic=target.topic,
        week_start_date=target.week_start_date,
        week_end_date=target.week_end_date,
    )
    return target.to_dict(solved_count=solved_count)


def create_weekly_target(student_id: int, cleaned_data: dict) -> dict:
    """Create a weekly DSA topic target owned by the authenticated student."""
    _ensure_active_student(student_id)
    _check_duplicate_or_overlapping_target(
        student_id=student_id,
        topic=cleaned_data["topic"],
        week_start_date=cleaned_data["week_start_date"],
        week_end_date=cleaned_data["week_end_date"],
    )

    target = DSAWeeklyTarget(student_id=student_id, **cleaned_data)
    db.session.add(target)
    db.session.commit()
    return _serialize_target_with_progress(target)


def list_weekly_targets(student_id: int, params: dict) -> tuple[list[dict], dict]:
    """List weekly DSA targets with automatic solved counts and available week windows."""
    _ensure_active_student(student_id)

    all_student_targets = (
        DSAWeeklyTarget.query.filter_by(student_id=student_id)
        .order_by(
            DSAWeeklyTarget.week_start_date.desc(),
            DSAWeeklyTarget.topic.asc(),
            DSAWeeklyTarget.target_id.asc(),
        )
        .all()
    )

    available_weeks_seen: set[tuple[str, str]] = set()
    available_weeks: list[dict[str, str]] = []
    for row in all_student_targets:
        pair = (row.week_start_date.isoformat(), row.week_end_date.isoformat())
        if pair not in available_weeks_seen:
            available_weeks_seen.add(pair)
            available_weeks.append(
                {
                    "week_start_date": pair[0],
                    "week_end_date": pair[1],
                }
            )
    available_weeks.sort(
        key=lambda item: (item["week_start_date"], item["week_end_date"]), reverse=True
    )

    filtered = []
    req_topic = params.get("topic")
    req_start = params.get("week_start_date")
    req_end = params.get("week_end_date")

    for row in all_student_targets:
        if req_topic and row.topic != req_topic:
            continue
        if req_start and req_end:
            if not (row.week_start_date <= req_end and row.week_end_date >= req_start):
                continue
        elif req_start and row.week_end_date < req_start:
            continue
        elif req_end and row.week_start_date > req_end:
            continue
        filtered.append(_serialize_target_with_progress(row))

    meta = {
        "total_targets": len(filtered),
        "available_weeks": available_weeks,
    }
    return filtered, meta


def update_weekly_target(student_id: int, target_id: int, cleaned_data: dict) -> dict:
    """Update a weekly DSA target owned by the authenticated student."""
    _ensure_active_student(student_id)
    target = _get_owned_target(student_id, target_id)

    if not cleaned_data:
        raise ServiceError("At least one valid field must be provided", status_code=400)

    next_topic = cleaned_data.get("topic", target.topic)
    next_start = cleaned_data.get("week_start_date", target.week_start_date)
    next_end = cleaned_data.get("week_end_date", target.week_end_date)

    span_days = (next_end - next_start).days
    if span_days <= 0:
        raise ServiceError(
            "Validation failed",
            status_code=400,
            errors={"week_end_date": "week_end_date must be after week_start_date"},
        )
    if span_days > 7:
        raise ServiceError(
            "Validation failed",
            status_code=400,
            errors={
                "week_end_date": "Target range must represent a valid single week (at most 7 days apart)"
            },
        )

    _check_duplicate_or_overlapping_target(
        student_id=student_id,
        topic=next_topic,
        week_start_date=next_start,
        week_end_date=next_end,
        exclude_target_id=target.target_id,
    )

    for key, value in cleaned_data.items():
        setattr(target, key, value)

    db.session.commit()
    return _serialize_target_with_progress(target)


def delete_weekly_target(student_id: int, target_id: int) -> None:
    """Delete a weekly DSA target owned by the authenticated student."""
    _ensure_active_student(student_id)
    target = _get_owned_target(student_id, target_id)
    db.session.delete(target)
    db.session.commit()
