from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from app.extensions import verify_database_connection
from app.services.dsa_service import (
    create_dsa_problem,
    delete_dsa_problem,
    get_dsa_analytics,
    get_dsa_problem,
    list_dsa_problems,
    update_dsa_problem,
)
from app.services.dsa_weekly_target_service import (
    create_weekly_target,
    delete_weekly_target,
    list_weekly_targets,
    update_weekly_target,
)
from app.utils import (
    error_response,
    get_authenticated_student_id,
    parse_json_body,
    success_response,
    validate_dsa_payload,
    validate_dsa_query_params,
    validate_dsa_weekly_target_payload,
    validate_dsa_weekly_target_query_params,
)

dsa_bp = Blueprint("dsa", __name__, url_prefix="/api/dsa")


@dsa_bp.get("/status")
@jwt_required()
def dsa_connection_status():
    """Verify real API and database connectivity for the DSA Tracker."""
    ok, err = verify_database_connection()
    if not ok:
        return error_response(
            "Database connection unavailable",
            errors={"database": err or "Unable to reach database"},
            status_code=503,
        )
    return success_response(
        "Database and API connection verified",
        data={"api_connected": True, "database_connected": True},
        status_code=200,
    )


@dsa_bp.post("")
@jwt_required()
def add_dsa_problem():
    """Add a new DSA problem for the authenticated student."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_dsa_payload(body, is_create=True)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = create_dsa_problem(student_id, cleaned)
    return success_response("DSA problem added successfully", data=data, status_code=201)


@dsa_bp.get("")
@jwt_required()
def get_dsa_problems():
    """List, filter, search, sort, and paginate DSA problems for the authenticated student."""
    params, errors = validate_dsa_query_params(request.args)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    items, meta = list_dsa_problems(student_id, params)
    return success_response(
        "DSA problems retrieved successfully", data=items, meta=meta, status_code=200
    )


@dsa_bp.get("/analytics")
@jwt_required()
def dsa_analytics():
    """Calculate DSA statistics and activity trends from the student's records."""
    student_id = get_authenticated_student_id()
    data = get_dsa_analytics(student_id)
    return success_response(
        "DSA analytics retrieved successfully", data=data, status_code=200
    )


@dsa_bp.get("/<int:problem_id>")
@jwt_required()
def get_single_dsa_problem(problem_id: int):
    """Retrieve a single DSA problem owned by the authenticated student."""
    student_id = get_authenticated_student_id()
    data = get_dsa_problem(student_id, problem_id)
    return success_response(
        "DSA problem retrieved successfully", data=data, status_code=200
    )


@dsa_bp.put("/<int:problem_id>")
@jwt_required()
def edit_dsa_problem(problem_id: int):
    """Update a DSA problem owned by the authenticated student."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_dsa_payload(body, is_create=False)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = update_dsa_problem(student_id, problem_id, cleaned)
    return success_response(
        "DSA problem updated successfully", data=data, status_code=200
    )


@dsa_bp.delete("/<int:problem_id>")
@jwt_required()
def remove_dsa_problem(problem_id: int):
    """Delete a DSA problem owned by the authenticated student."""
    student_id = get_authenticated_student_id()
    delete_dsa_problem(student_id, problem_id)
    return success_response("DSA problem deleted successfully", status_code=200)


@dsa_bp.post("/weekly-targets")
@jwt_required()
def add_weekly_target():
    """Create a weekly DSA topic target for the authenticated student."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_dsa_weekly_target_payload(body, is_create=True)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = create_weekly_target(student_id, cleaned)
    return success_response(
        "Weekly target added successfully", data=data, status_code=201
    )


@dsa_bp.get("/weekly-targets")
@jwt_required()
def get_weekly_targets():
    """List weekly DSA topic targets and live solved progress for the authenticated student."""
    params, errors = validate_dsa_weekly_target_query_params(request.args)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    items, meta = list_weekly_targets(student_id, params)
    return success_response(
        "Weekly targets retrieved successfully", data=items, meta=meta, status_code=200
    )


@dsa_bp.put("/weekly-targets/<int:target_id>")
@jwt_required()
def edit_weekly_target(target_id: int):
    """Update a weekly DSA topic target owned by the authenticated student."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_dsa_weekly_target_payload(body, is_create=False)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = update_weekly_target(student_id, target_id, cleaned)
    return success_response(
        "Weekly target updated successfully", data=data, status_code=200
    )


@dsa_bp.delete("/weekly-targets/<int:target_id>")
@jwt_required()
def remove_weekly_target(target_id: int):
    """Delete a weekly DSA topic target owned by the authenticated student."""
    student_id = get_authenticated_student_id()
    delete_weekly_target(student_id, target_id)
    return success_response("Weekly target deleted successfully", status_code=200)
