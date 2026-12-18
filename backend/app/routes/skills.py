from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from app.services.skill_service import (
    create_skill,
    delete_skill,
    list_skills,
    update_skill,
)
from app.utils import (
    error_response,
    get_authenticated_student_id,
    parse_json_body,
    success_response,
    validate_skill_payload,
    validate_skill_query_params,
)

skills_bp = Blueprint("skills", __name__, url_prefix="/api/skills")


@skills_bp.post("")
@jwt_required()
def add_skill():
    """Add a new technical skill for the authenticated student."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_skill_payload(body, is_create=True)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = create_skill(student_id, cleaned)
    return success_response("Skill added successfully", data=data, status_code=201)


@skills_bp.get("")
@jwt_required()
def get_skills():
    """List and filter technical skills for the authenticated student."""
    params, errors = validate_skill_query_params(request.args)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    items = list_skills(student_id, params)
    return success_response("Skills retrieved successfully", data=items, status_code=200)


@skills_bp.put("/<int:skill_id>")
@jwt_required()
def edit_skill(skill_id: int):
    """Update a technical skill owned by the authenticated student."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_skill_payload(body, is_create=False)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = update_skill(student_id, skill_id, cleaned)
    return success_response("Skill updated successfully", data=data, status_code=200)


@skills_bp.delete("/<int:skill_id>")
@jwt_required()
def remove_skill(skill_id: int):
    """Delete a technical skill owned by the authenticated student."""
    student_id = get_authenticated_student_id()
    delete_skill(student_id, skill_id)
    return success_response("Skill deleted successfully", status_code=200)
