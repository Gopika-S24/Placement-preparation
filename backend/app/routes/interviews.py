from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from app.services.interview_service import (
    create_interview,
    delete_interview,
    get_interview,
    get_interview_analytics,
    list_interviews,
    update_interview,
)
from app.utils import (
    error_response,
    get_authenticated_student_id,
    parse_json_body,
    success_response,
    validate_interview_payload,
    validate_interview_query_params,
)

interviews_bp = Blueprint("interviews", __name__, url_prefix="/api/interviews")


@interviews_bp.post("")
@jwt_required()
def add_interview():
    """Add a new mock interview record for the authenticated student."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_interview_payload(body, is_create=True)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = create_interview(student_id, cleaned)
    return success_response("Mock interview added successfully", data=data, status_code=201)


@interviews_bp.get("")
@jwt_required()
def get_interviews():
    """List, filter, sort, and paginate mock interviews for the authenticated student."""
    params, errors = validate_interview_query_params(request.args)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    items, meta = list_interviews(student_id, params)
    return success_response(
        "Mock interviews retrieved successfully", data=items, meta=meta, status_code=200
    )


@interviews_bp.get("/analytics")
@jwt_required()
def interview_analytics():
    """Calculate mock interview analytics from the student's records."""
    student_id = get_authenticated_student_id()
    data = get_interview_analytics(student_id)
    return success_response(
        "Mock interview analytics retrieved successfully", data=data, status_code=200
    )


@interviews_bp.get("/<int:interview_id>")
@jwt_required()
def get_single_interview(interview_id: int):
    """Retrieve a single mock interview owned by the authenticated student."""
    student_id = get_authenticated_student_id()
    data = get_interview(student_id, interview_id)
    return success_response(
        "Mock interview retrieved successfully", data=data, status_code=200
    )


@interviews_bp.put("/<int:interview_id>")
@jwt_required()
def edit_interview(interview_id: int):
    """Update a mock interview owned by the authenticated student."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_interview_payload(body, is_create=False)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = update_interview(student_id, interview_id, cleaned)
    return success_response(
        "Mock interview updated successfully", data=data, status_code=200
    )


@interviews_bp.delete("/<int:interview_id>")
@jwt_required()
def remove_interview(interview_id: int):
    """Delete a mock interview owned by the authenticated student."""
    student_id = get_authenticated_student_id()
    delete_interview(student_id, interview_id)
    return success_response("Mock interview deleted successfully", status_code=200)
