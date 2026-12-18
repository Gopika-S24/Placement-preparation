from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from app.services.analytics_service import (
    get_analytics_improvements,
    get_analytics_overview,
    get_analytics_readiness,
    get_analytics_trends,
    get_dashboard_data,
)
from app.utils import (
    error_response,
    get_authenticated_student_id,
    success_response,
    validate_trends_query_params,
)

analytics_bp = Blueprint("analytics", __name__, url_prefix="/api")


@analytics_bp.get("/dashboard")
@jwt_required()
def dashboard():
    """Return main dashboard summary cards, welcome details, and readiness score."""
    student_id = get_authenticated_student_id()
    data = get_dashboard_data(student_id)
    return success_response(
        "Dashboard data retrieved successfully", data=data, status_code=200
    )


@analytics_bp.get("/analytics/overview")
@jwt_required()
def analytics_overview():
    """Return combined detailed analytics across all modules."""
    student_id = get_authenticated_student_id()
    data = get_analytics_overview(student_id)
    return success_response(
        "Analytics overview retrieved successfully", data=data, status_code=200
    )


@analytics_bp.get("/analytics/trends")
@jwt_required()
def analytics_trends():
    """Return weekly or monthly progress trends across all modules."""
    params, errors = validate_trends_query_params(request.args)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = get_analytics_trends(student_id, params["period"], params["limit"])
    return success_response(
        "Analytics trends retrieved successfully", data=data, status_code=200
    )


@analytics_bp.get("/analytics/improvements")
@jwt_required()
def analytics_improvements():
    """Return data-driven weak areas and actionable improvement insights."""
    student_id = get_authenticated_student_id()
    data = get_analytics_improvements(student_id)
    return success_response(
        "Improvement insights retrieved successfully", data=data, status_code=200
    )


@analytics_bp.get("/analytics/readiness")
@jwt_required()
def analytics_readiness():
    """Calculate and return the weighted placement readiness score breakdown."""
    student_id = get_authenticated_student_id()
    data = get_analytics_readiness(student_id)
    return success_response(
        "Placement readiness score calculated successfully", data=data, status_code=200
    )
