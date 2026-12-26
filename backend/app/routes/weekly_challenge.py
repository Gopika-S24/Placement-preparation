from flask import Blueprint
from flask_jwt_extended import jwt_required

from app.services.weekly_challenge_service import (
    get_attempt_results,
    get_current_weekly_challenge,
    get_weekly_challenge_detail,
    get_weekly_challenge_history,
    save_attempt_progress,
    start_or_resume_weekly_challenge,
    submit_weekly_challenge,
)
from app.utils import (
    error_response,
    get_authenticated_student_id,
    parse_json_body,
    success_response,
)

weekly_challenge_bp = Blueprint(
    "weekly_challenge", __name__, url_prefix="/api/weekly-challenge"
)


@weekly_challenge_bp.get("/current")
@jwt_required()
def current_weekly_challenge():
    """Return the current week's shared challenge and authenticated student's status."""
    student_id = get_authenticated_student_id()
    data = get_current_weekly_challenge(student_id)
    return success_response(
        "Current weekly aptitude challenge retrieved successfully",
        data=data,
        status_code=200,
    )


@weekly_challenge_bp.get("/history")
@jwt_required()
def weekly_challenge_history():
    """Return authenticated student's past weekly challenge attempts and score trend."""
    student_id = get_authenticated_student_id()
    data = get_weekly_challenge_history(student_id)
    return success_response(
        "Weekly challenge history retrieved successfully",
        data=data,
        status_code=200,
    )


@weekly_challenge_bp.get("/results/<int:attempt_id>")
@jwt_required()
def weekly_challenge_results(attempt_id: int):
    """Return graded summary and answer explanations for an owned completed attempt."""
    student_id = get_authenticated_student_id()
    data = get_attempt_results(student_id, attempt_id)
    return success_response(
        "Weekly challenge results retrieved successfully",
        data=data,
        status_code=200,
    )


@weekly_challenge_bp.get("/<int:challenge_id>")
@jwt_required()
def weekly_challenge_detail(challenge_id: int):
    """Return challenge metadata and attempt status for the authenticated student."""
    student_id = get_authenticated_student_id()
    data = get_weekly_challenge_detail(student_id, challenge_id)
    return success_response(
        "Weekly aptitude challenge retrieved successfully",
        data=data,
        status_code=200,
    )


@weekly_challenge_bp.post("/<int:challenge_id>/start")
@jwt_required()
def start_weekly_challenge(challenge_id: int):
    """Start or resume a timed weekly aptitude challenge attempt."""
    student_id = get_authenticated_student_id()
    data = start_or_resume_weekly_challenge(student_id, challenge_id)
    return success_response(
        "Weekly challenge attempt ready",
        data=data,
        status_code=200,
    )


@weekly_challenge_bp.put("/attempts/<int:attempt_id>/progress")
@jwt_required()
def update_weekly_challenge_progress(attempt_id: int):
    """Auto-save student answers and review flags during an active attempt."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    student_id = get_authenticated_student_id()
    data = save_attempt_progress(student_id, attempt_id, body)
    return success_response(
        "Progress saved",
        data=data,
        status_code=200,
    )


@weekly_challenge_bp.post("/<int:challenge_id>/submit")
@jwt_required()
def submit_challenge(challenge_id: int):
    """Grade and finalize a weekly challenge attempt."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    student_id = get_authenticated_student_id()
    data = submit_weekly_challenge(student_id, challenge_id, body)
    return success_response(
        "Weekly aptitude challenge submitted successfully",
        data=data,
        status_code=201,
    )
