from collections import defaultdict
import math

from app.extensions import db
from app.models.mock_interview import MockInterview
from app.services.auth_service import ServiceError
from app.services.dsa_service import _ensure_active_student

INTERVIEW_DIMENSION_LABELS = (
    ("technical_score", "Technical"),
    ("problem_solving_score", "Problem Solving"),
    ("communication_score", "Communication"),
    ("hr_score", "HR"),
)


def _get_owned_interview(student_id: int, interview_id: int) -> MockInterview:
    interview = db.session.get(MockInterview, interview_id)
    if interview is None:
        raise ServiceError("Mock interview not found", status_code=404)
    if int(interview.student_id) != student_id:
        raise ServiceError(
            "You do not have permission to access this resource", status_code=403
        )
    return interview


def create_interview(student_id: int, cleaned_data: dict) -> dict:
    """Create a mock interview record owned by the authenticated student."""
    _ensure_active_student(student_id)
    interview = MockInterview(student_id=student_id, **cleaned_data)
    db.session.add(interview)
    db.session.commit()
    return interview.to_dict()


def list_interviews(student_id: int, params: dict) -> tuple[list[dict], dict]:
    """List, filter, sort, and paginate mock interviews for the authenticated student."""
    _ensure_active_student(student_id)

    query = MockInterview.query.filter(MockInterview.student_id == student_id)

    if "interview_type" in params:
        query = query.filter(MockInterview.interview_type == params["interview_type"])

    if "company_name" in params:
        query = query.filter(
            MockInterview.company_name.ilike(f"%{params['company_name']}%")
        )

    if "start_date" in params:
        query = query.filter(MockInterview.interview_date >= params["start_date"])

    if "end_date" in params:
        query = query.filter(MockInterview.interview_date <= params["end_date"])

    sort_col = (
        MockInterview.created_at
        if params["sort_by"] == "created_at"
        else MockInterview.interview_date
    )
    ordered_col = sort_col.asc() if params["sort_order"] == "asc" else sort_col.desc()
    tiebreaker = (
        MockInterview.interview_id.asc()
        if params["sort_order"] == "asc"
        else MockInterview.interview_id.desc()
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


def get_interview(student_id: int, interview_id: int) -> dict:
    """Retrieve a single mock interview owned by the authenticated student."""
    _ensure_active_student(student_id)
    interview = _get_owned_interview(student_id, interview_id)
    return interview.to_dict()


def update_interview(student_id: int, interview_id: int, cleaned_data: dict) -> dict:
    """Update a mock interview owned by the authenticated student."""
    _ensure_active_student(student_id)
    interview = _get_owned_interview(student_id, interview_id)

    if not cleaned_data:
        raise ServiceError("At least one valid field must be provided", status_code=400)

    for key, value in cleaned_data.items():
        setattr(interview, key, value)

    db.session.commit()
    return interview.to_dict()


def delete_interview(student_id: int, interview_id: int) -> None:
    """Delete a mock interview owned by the authenticated student."""
    _ensure_active_student(student_id)
    interview = _get_owned_interview(student_id, interview_id)
    db.session.delete(interview)
    db.session.commit()


def get_interview_analytics(student_id: int) -> dict:
    """Compute real-time mock interview analytics from the student's records."""
    _ensure_active_student(student_id)

    interviews = (
        MockInterview.query.filter_by(student_id=student_id)
        .order_by(MockInterview.interview_date.asc(), MockInterview.interview_id.asc())
        .all()
    )

    total = len(interviews)
    if total == 0:
        return {
            "total_interviews": 0,
            "average_scores": {
                "technical_score": 0.0,
                "problem_solving_score": 0.0,
                "communication_score": 0.0,
                "hr_score": 0.0,
                "overall_score": 0.0,
            },
            "highest_overall_score": 0.0,
            "by_company": [],
            "by_type": [],
            "recent_trend": [],
            "recent_interviews": [],
            "areas_requiring_improvement": {
                "weakest_dimension": None,
                "weakest_average_score": 0.0,
                "low_scoring_dimensions": [],
                "recent_improvement_notes": [],
            },
        }

    tech_sum = 0.0
    ps_sum = 0.0
    comm_sum = 0.0
    hr_sum = 0.0
    overall_sum = 0.0
    highest_overall = 0.0

    type_stats: dict[str, dict[str, float]] = defaultdict(
        lambda: {"count": 0, "overall_sum": 0.0}
    )
    company_stats: dict[str, dict[str, float]] = defaultdict(
        lambda: {"count": 0, "overall_sum": 0.0}
    )

    for item in interviews:
        tech = float(item.technical_score)
        ps = float(item.problem_solving_score)
        comm = float(item.communication_score)
        hr = float(item.hr_score)
        raw_overall = (tech + ps + comm + hr) / 4.0
        overall = item.compute_overall_score()

        tech_sum += tech
        ps_sum += ps
        comm_sum += comm
        hr_sum += hr
        overall_sum += raw_overall
        if overall > highest_overall:
            highest_overall = overall

        type_stats[item.interview_type]["count"] += 1
        type_stats[item.interview_type]["overall_sum"] += raw_overall

        company_key = item.company_name.strip()
        company_stats[company_key]["count"] += 1
        company_stats[company_key]["overall_sum"] += raw_overall

    avg_scores = {
        "technical_score": round(tech_sum / total, 2),
        "problem_solving_score": round(ps_sum / total, 2),
        "communication_score": round(comm_sum / total, 2),
        "hr_score": round(hr_sum / total, 2),
        "overall_score": round(overall_sum / total, 2),
    }

    by_type = sorted(
        [
            {
                "interview_type": itype,
                "count": int(stats["count"]),
                "average_overall_score": round(
                    stats["overall_sum"] / stats["count"], 2
                ),
            }
            for itype, stats in type_stats.items()
        ],
        key=lambda entry: (-entry["count"], entry["interview_type"]),
    )

    by_company = sorted(
        [
            {
                "company_name": company,
                "count": int(stats["count"]),
                "average_overall_score": round(
                    stats["overall_sum"] / stats["count"], 2
                ),
            }
            for company, stats in company_stats.items()
        ],
        key=lambda entry: (-entry["count"], entry["company_name"].lower()),
    )

    recent_trend = [
        {
            "interview_date": item.interview_date.isoformat(),
            "overall_score": item.compute_overall_score(),
        }
        for item in interviews[-10:]
    ]

    recent_interviews = [item.to_dict() for item in reversed(interviews[-5:])]

    weakest_key, _ = min(
        INTERVIEW_DIMENSION_LABELS, key=lambda pair: avg_scores[pair[0]]
    )
    low_scoring_dimensions = [
        {
            "dimension": dim_key,
            "label": dim_label,
            "average_score": avg_scores[dim_key],
        }
        for dim_key, dim_label in INTERVIEW_DIMENSION_LABELS
        if avg_scores[dim_key] < 7.0
    ]

    recent_improvement_notes = []
    for item in reversed(interviews):
        if item.improvement_notes:
            recent_improvement_notes.append(
                {
                    "interview_id": int(item.interview_id),
                    "interview_date": item.interview_date.isoformat(),
                    "company_name": item.company_name,
                    "interview_type": item.interview_type,
                    "improvement_notes": item.improvement_notes,
                }
            )
            if len(recent_improvement_notes) >= 5:
                break

    return {
        "total_interviews": total,
        "average_scores": avg_scores,
        "highest_overall_score": round(highest_overall, 2),
        "by_company": by_company,
        "by_type": by_type,
        "recent_trend": recent_trend,
        "recent_interviews": recent_interviews,
        "areas_requiring_improvement": {
            "weakest_dimension": weakest_key,
            "weakest_average_score": avg_scores[weakest_key],
            "low_scoring_dimensions": low_scoring_dimensions,
            "recent_improvement_notes": recent_improvement_notes,
        },
    }
