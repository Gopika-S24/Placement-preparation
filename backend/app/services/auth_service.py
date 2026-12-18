from datetime import datetime, timezone

from flask import current_app
from flask_jwt_extended import create_access_token
from sqlalchemy import func

from app.extensions import db
from app.models.revoked_token import RevokedToken
from app.models.student import Student, utcnow_naive


class ServiceError(Exception):
    """Domain error carrying HTTP status code and optional field errors."""

    def __init__(self, message: str, status_code: int = 400, errors: dict | None = None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.errors = errors


def register_student(username: str, password: str) -> dict:
    """Create a new student account and issue an initial JWT access token."""
    existing = Student.query.filter(
        func.lower(Student.username) == username.lower()
    ).first()
    if existing is not None:
        raise ServiceError(
            "Username already exists",
            status_code=409,
            errors={"username": "This username is already taken"},
        )

    student = Student(username=username, is_profile_completed=False, is_active=True)
    student.set_password(password)
    db.session.add(student)
    db.session.commit()

    access_token = create_access_token(identity=str(student.student_id))
    expires_in = int(current_app.config["JWT_ACCESS_TOKEN_EXPIRES"].total_seconds())

    return {
        "access_token": access_token,
        "token_type": "Bearer",
        "expires_in": expires_in,
        "user": student.to_dict(include_login_meta=False),
    }


def login_student(username: str, password: str) -> dict:
    """Authenticate an existing student and issue a JWT access token."""
    student = Student.query.filter(
        func.lower(Student.username) == username.strip().lower()
    ).first()

    if student is None or not student.check_password(password):
        raise ServiceError("Invalid username or password", status_code=401)

    if not student.is_active:
        raise ServiceError("Student account is inactive", status_code=403)

    student.last_login_at = utcnow_naive()
    db.session.commit()

    access_token = create_access_token(identity=str(student.student_id))
    expires_in = int(current_app.config["JWT_ACCESS_TOKEN_EXPIRES"].total_seconds())

    return {
        "access_token": access_token,
        "token_type": "Bearer",
        "expires_in": expires_in,
        "user": {
            "student_id": int(student.student_id),
            "username": student.username,
            "is_profile_completed": bool(student.is_profile_completed),
            "last_login_at": student.to_dict(include_login_meta=True)["last_login_at"],
        },
    }


def get_current_student(student_id: int) -> dict:
    """Fetch the authenticated student's account information."""
    student = db.session.get(Student, student_id)
    if student is None or not student.is_active:
        raise ServiceError("Authenticated student not found or inactive", status_code=401)
    return student.to_dict(include_login_meta=True)


def logout_student(jwt_payload: dict) -> None:
    """Persist the JWT jti in revoked_tokens so the token cannot be reused."""
    jti = jwt_payload.get("jti")
    sub = jwt_payload.get("sub")
    exp_ts = jwt_payload.get("exp")

    if not jti or not sub or not exp_ts:
        raise ServiceError("Invalid authentication token", status_code=401)

    already_revoked = RevokedToken.query.filter_by(jti=jti).first()
    if already_revoked is not None:
        return

    expires_at = datetime.fromtimestamp(exp_ts, tz=timezone.utc).replace(tzinfo=None)
    revoked = RevokedToken(
        jti=jti,
        student_id=int(sub),
        expires_at=expires_at,
    )
    db.session.add(revoked)
    db.session.commit()
