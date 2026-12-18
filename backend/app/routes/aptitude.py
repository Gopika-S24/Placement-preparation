from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from app.services.aptitude_service import (
    create_aptitude_test,
    delete_aptitude_test,
    get_aptitude_analytics,
    get_aptitude_test,
    list_aptitude_tests,
    update_aptitude_test,
)
from app.utils import (
    error_response,
    get_authenticated_student_id,
    parse_json_body,
    success_response,
    validate_aptitude_payload,
    validate_aptitude_query_params,
)

aptitude_bp = Blueprint("aptitude", __name__, url_prefix="/api/aptitude")


@aptitude_bp.post("")
@jwt_required()
def add_aptitude_test():
    """Add a new aptitude test record for the authenticated student."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_aptitude_payload(body, is_create=True)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = create_aptitude_test(student_id, cleaned)
    return success_response("Aptitude test added successfully", data=data, status_code=201)


@aptitude_bp.get("")
@jwt_required()
def get_aptitude_tests():
    """List, filter, search, sort, and paginate aptitude tests for the authenticated student."""
    params, errors = validate_aptitude_query_params(request.args)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    items, meta = list_aptitude_tests(student_id, params)
    return success_response(
        "Aptitude tests retrieved successfully", data=items, meta=meta, status_code=200
    )


@aptitude_bp.get("/analytics")
@jwt_required()
def aptitude_analytics():
    """Calculate aptitude test analytics from the student's records."""
    student_id = get_authenticated_student_id()
    data = get_aptitude_analytics(student_id)
    return success_response(
        "Aptitude analytics retrieved successfully", data=data, status_code=200
    )


@aptitude_bp.get("/<int:test_id>")
@jwt_required()
def get_single_aptitude_test(test_id: int):
    """Retrieve a single aptitude test owned by the authenticated student."""
    student_id = get_authenticated_student_id()
    data = get_aptitude_test(student_id, test_id)
    return success_response(
        "Aptitude test retrieved successfully", data=data, status_code=200
    )


@aptitude_bp.put("/<int:test_id>")
@jwt_required()
def edit_aptitude_test(test_id: int):
    """Update an aptitude test owned by the authenticated student."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_aptitude_payload(body, is_create=False)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = update_aptitude_test(student_id, test_id, cleaned)
    return success_response(
        "Aptitude test updated successfully", data=data, status_code=200
    )


@aptitude_bp.delete("/<int:test_id>")
@jwt_required()
def remove_aptitude_test(test_id: int):
    """Delete an aptitude test owned by the authenticated student."""
    student_id = get_authenticated_student_id()
    delete_aptitude_test(student_id, test_id)
    return success_response("Aptitude test deleted successfully", status_code=200)
