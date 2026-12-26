from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from app.services.study_plan_service import (
    delete_study_plan,
    generate_and_save_study_plan,
    get_study_plan_by_id,
    list_study_plans,
    update_study_plan_progress,
)
from app.utils import (
    error_response,
    get_authenticated_student_id,
    success_response,
)

study_plans_bp = Blueprint("study_plans", __name__, url_prefix="/api/study-plans")


@study_plans_bp.post("/generate")
@jwt_required()
def generate_study_plan():
    """Generate a personalized weekly or monthly AI study plan using Gemini."""
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return error_response(
            "Validation failed",
            errors={"duration_type": "Request JSON body with duration_type is required."},
            status_code=400,
        )

    duration_type = body.get("duration_type")
    student_id = get_authenticated_student_id()
    plan = generate_and_save_study_plan(student_id, duration_type)
    return success_response(
        "AI study plan generated successfully",
        data={"plan": plan},
        status_code=201,
    )


@study_plans_bp.get("")
@jwt_required()
def get_study_plans():
    """List previously generated study plans for the authenticated student."""
    student_id = get_authenticated_student_id()
    duration_type = request.args.get("duration_type")
    raw_limit = request.args.get("limit", "20")
    try:
        limit = int(raw_limit)
    except ValueError:
        return error_response(
            "Validation failed",
            errors={"limit": "limit must be a positive integer."},
            status_code=400,
        )

    plans = list_study_plans(student_id, duration_type=duration_type, limit=limit)
    return success_response(
        "Study plans retrieved successfully",
        data={"items": plans, "total": len(plans)},
        status_code=200,
    )


@study_plans_bp.get("/<int:plan_id>")
@jwt_required()
def get_study_plan(plan_id: int):
    """Retrieve a specific study plan owned by the authenticated student."""
    student_id = get_authenticated_student_id()
    plan = get_study_plan_by_id(student_id, plan_id)
    return success_response(
        "Study plan retrieved successfully",
        data={"plan": plan},
        status_code=200,
    )


@study_plans_bp.patch("/<int:plan_id>/activities")
@jwt_required()
def patch_study_plan_activities(plan_id: int):
    """Update completed activities and recalculate progress for a saved study plan."""
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return error_response(
            "Validation failed",
            errors={"body": "JSON request body is required."},
            status_code=400,
        )

    student_id = get_authenticated_student_id()
    plan = update_study_plan_progress(
        student_id=student_id,
        plan_id=plan_id,
        activity_id=body.get("activity_id"),
        completed=body.get("completed"),
        completed_activities=body.get("completed_activities"),
    )
    return success_response(
        "Study plan progress updated successfully",
        data={"plan": plan},
        status_code=200,
    )


@study_plans_bp.delete("/<int:plan_id>")
@jwt_required()
def remove_study_plan(plan_id: int):
    """Delete a study plan belonging to the authenticated student."""
    student_id = get_authenticated_student_id()
    delete_study_plan(student_id, plan_id)
    return success_response("Study plan deleted successfully", status_code=200)
