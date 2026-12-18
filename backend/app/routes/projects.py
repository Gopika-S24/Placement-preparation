from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from app.services.project_service import (
    create_project,
    delete_project,
    get_project,
    list_projects,
    update_project,
)
from app.utils import (
    error_response,
    get_authenticated_student_id,
    parse_json_body,
    success_response,
    validate_project_payload,
    validate_project_query_params,
)

projects_bp = Blueprint("projects", __name__, url_prefix="/api/projects")


@projects_bp.post("")
@jwt_required()
def add_project():
    """Add a new project for the authenticated student."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_project_payload(body, is_create=True)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = create_project(student_id, cleaned)
    return success_response("Project added successfully", data=data, status_code=201)


@projects_bp.get("")
@jwt_required()
def get_projects():
    """List, filter, search, sort, and paginate projects for the authenticated student."""
    params, errors = validate_project_query_params(request.args)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    items, meta = list_projects(student_id, params)
    return success_response(
        "Projects retrieved successfully", data=items, meta=meta, status_code=200
    )


@projects_bp.get("/<int:project_id>")
@jwt_required()
def get_single_project(project_id: int):
    """Retrieve a single project owned by the authenticated student."""
    student_id = get_authenticated_student_id()
    data = get_project(student_id, project_id)
    return success_response("Project retrieved successfully", data=data, status_code=200)


@projects_bp.put("/<int:project_id>")
@jwt_required()
def edit_project(project_id: int):
    """Update a project owned by the authenticated student."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_project_payload(body, is_create=False)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = update_project(student_id, project_id, cleaned)
    return success_response("Project updated successfully", data=data, status_code=200)


@projects_bp.delete("/<int:project_id>")
@jwt_required()
def remove_project(project_id: int):
    """Delete a project owned by the authenticated student."""
    student_id = get_authenticated_student_id()
    delete_project(student_id, project_id)
    return success_response("Project deleted successfully", status_code=200)
