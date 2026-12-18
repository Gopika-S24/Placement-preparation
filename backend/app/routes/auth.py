from flask import Blueprint
from flask_jwt_extended import get_jwt, jwt_required

from app.services.auth_service import (
    get_current_student,
    login_student,
    logout_student,
    register_student,
)
from app.utils import (
    error_response,
    get_authenticated_student_id,
    parse_json_body,
    success_response,
    validate_password,
    validate_username,
)

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.post("/register")
def register():
    """Register a new student account with username and password."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    username, user_err = validate_username(body.get("username"))
    password, pass_err = validate_password(body.get("password"))

    errors = {}
    if user_err:
        errors["username"] = user_err
    if pass_err:
        errors["password"] = pass_err
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    data = register_student(username, password)
    return success_response("Student registered successfully", data=data, status_code=201)


@auth_bp.post("/login")
def login():
    """Authenticate a student and return a JWT access token."""
    body, parse_err = parse_json_body()
    if parse_err:
        return error_response(parse_err, status_code=400)

    raw_username = body.get("username")
    raw_password = body.get("password")

    errors = {}
    if not isinstance(raw_username, str) or not raw_username.strip():
        errors["username"] = "Username is required"
    if not isinstance(raw_password, str) or not raw_password:
        errors["password"] = "Password is required"
    if errors:
        return error_response("Validation failed", errors=errors, status_code=400)

    data = login_student(raw_username, raw_password)
    return success_response("Login successful", data=data, status_code=200)


@auth_bp.get("/me")
@jwt_required()
def me():
    """Return the currently authenticated student's account information."""
    student_id = get_authenticated_student_id()
    data = get_current_student(student_id)
    return success_response("Authenticated user retrieved", data=data, status_code=200)


@auth_bp.post("/logout")
@jwt_required()
def logout():
    """Revoke the current JWT access token in the database blocklist."""
    logout_student(get_jwt())
    return success_response("Logged out successfully", status_code=200)
