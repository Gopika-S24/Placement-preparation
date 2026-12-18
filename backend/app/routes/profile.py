from flask import Blueprint, current_app, request, send_file
from flask_jwt_extended import jwt_required

from app.services.profile_service import (
    get_student_profile,
    get_student_resume_file,
    setup_student_profile,
    update_student_profile,
    upload_student_resume,
)
from app.utils import (
    error_response,
    get_authenticated_student_id,
    parse_json_body,
    success_response,
    validate_profile_payload,
)

profile_bp = Blueprint("profile", __name__, url_prefix="/api/profile")


@profile_bp.get("")
@jwt_required()
def get_profile():
    """Return the authenticated student's profile."""
    student_id = get_authenticated_student_id()
    data = get_student_profile(student_id)
    return success_response("Profile retrieved successfully", data=data, status_code=200)


@profile_bp.post("/setup")
@jwt_required()
def setup_profile():
    """Complete first-login profile setup for the authenticated student."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_profile_payload(body, is_setup=True)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = setup_student_profile(student_id, cleaned)
    return success_response("Profile setup completed successfully", data=data, status_code=201)


@profile_bp.put("")
@jwt_required()
def update_profile():
    """Edit the authenticated student's existing profile."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    cleaned, errors = validate_profile_payload(body, is_setup=False)
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    student_id = get_authenticated_student_id()
    data = update_student_profile(student_id, cleaned)
    return success_response("Profile updated successfully", data=data, status_code=200)


@profile_bp.post("/resume")
@jwt_required()
def upload_resume():
    """Upload or replace the authenticated student's resume file."""
    student_id = get_authenticated_student_id()
    file_storage = request.files.get("resume")
    data = upload_student_resume(
        student_id=student_id,
        file_storage=file_storage,
        resume_folder=current_app.config["RESUME_UPLOAD_FOLDER"],
        max_bytes=current_app.config["MAX_CONTENT_LENGTH"],
    )
    return success_response("Resume uploaded successfully", data=data, status_code=200)


@profile_bp.get("/resume")
@jwt_required()
def download_resume():
    """Download/preview the authenticated student's uploaded resume."""
    student_id = get_authenticated_student_id()
    abs_path, profile = get_student_resume_file(
        student_id=student_id,
        resume_folder=current_app.config["RESUME_UPLOAD_FOLDER"],
    )
    return send_file(
        abs_path,
        mimetype=profile.resume_mime_type or "application/octet-stream",
        as_attachment=False,
        download_name=profile.resume_filename,
    )
