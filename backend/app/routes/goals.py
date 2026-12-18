from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from app.services.goal_service import (
    create_goal,
    delete_goal,
    get_goal,
    get_goal_analytics,
    list_goals,
    log_goal_progress,
    update_goal,
)
from app.utils import (
    error_response,
    get_authenticated_student_id,
    parse_json_body,
    success_response,
    validate_goal_payload,
    validate_goal_progress_payload,
    validate_goal_query_params,
)

goals_bp = Blueprint("goals", __name__, url_prefix="/api/goals")


@goals_bp.post("")
@jwt_required()
def add_goal():
    """Create a new placement preparation goal for the authenticated student."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_goal_payload(body, is_create=True)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = create_goal(student_id, cleaned)
    return success_response("Goal created successfully", data=data, status_code=201)


@goals_bp.get("")
@jwt_required()
def get_goals():
    """List, filter, search, sort, and paginate goals for the authenticated student."""
    params, errors = validate_goal_query_params(request.args)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    items, meta = list_goals(student_id, params)
    return success_response(
        "Goals retrieved successfully", data=items, meta=meta, status_code=200
    )


@goals_bp.get("/analytics")
@jwt_required()
def goal_analytics():
    """Calculate goal completion and progress trend analytics from the student's records."""
    student_id = get_authenticated_student_id()
    data = get_goal_analytics(student_id)
    return success_response(
        "Goal analytics retrieved successfully", data=data, status_code=200
    )


@goals_bp.get("/<int:goal_id>")
@jwt_required()
def get_single_goal(goal_id: int):
    """Retrieve a single goal and its progress history owned by the authenticated student."""
    student_id = get_authenticated_student_id()
    data = get_goal(student_id, goal_id)
    return success_response("Goal retrieved successfully", data=data, status_code=200)


@goals_bp.put("/<int:goal_id>")
@jwt_required()
def edit_goal(goal_id: int):
    """Update a goal owned by the authenticated student."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_goal_payload(body, is_create=False)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = update_goal(student_id, goal_id, cleaned)
    return success_response("Goal updated successfully", data=data, status_code=200)


@goals_bp.post("/<int:goal_id>/progress")
@jwt_required()
def add_goal_progress(goal_id: int):
    """Log incremental progress against an owned goal and sync its completion status."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_goal_progress_payload(body)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = log_goal_progress(student_id, goal_id, cleaned)
    return success_response(
        "Goal progress updated successfully", data=data, status_code=200
    )


@goals_bp.delete("/<int:goal_id>")
@jwt_required()
def remove_goal(goal_id: int):
    """Delete a goal owned by the authenticated student."""
    student_id = get_authenticated_student_id()
    delete_goal(student_id, goal_id)
    return success_response("Goal deleted successfully", status_code=200)
