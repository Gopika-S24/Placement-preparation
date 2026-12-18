import os
import uuid

from sqlalchemy import func
from werkzeug.datastructures import FileStorage
from werkzeug.utils import secure_filename

from app.extensions import db
from app.models.student import Student, utcnow_naive
from app.models.student_profile import StudentProfile
from app.models.student_profile import format_utc
from app.services.auth_service import ServiceError

ALLOWED_MIME_MAP = {
    ".pdf": "application/pdf",
    ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}

MAGIC_SIGNATURES = {
    ".pdf": (b"%PDF-",),
    ".doc": (b"\xD0\xCF\x11\xE0\xA1\xB1\x1A\xE1",),
    ".docx": (b"PK\x03\x04",),
}


def _get_active_student(student_id: int) -> Student:
    student = db.session.get(Student, student_id)
    if student is None or not student.is_active:
        raise ServiceError("Authenticated student not found or inactive", status_code=401)
    return student


def _ensure_email_unique(email: str, exclude_student_id: int | None = None) -> None:
    query = StudentProfile.query.filter(func.lower(StudentProfile.email) == email.lower())
    if exclude_student_id is not None:
        query = query.filter(StudentProfile.student_id != exclude_student_id)
    if query.first() is not None:
        raise ServiceError(
            "Email address is already in use",
            status_code=409,
            errors={"email": "This email is already registered to another profile"},
        )


def get_student_profile(student_id: int) -> dict:
    """Retrieve the authenticated student's profile."""
    _get_active_student(student_id)
    profile = StudentProfile.query.filter_by(student_id=student_id).first()
    if profile is None:
        raise ServiceError("Profile setup has not been completed yet", status_code=404)
    return profile.to_dict()


def setup_student_profile(student_id: int, cleaned_data: dict) -> dict:
    """Create the initial profile for a student and mark setup as completed."""
    student = _get_active_student(student_id)
    if StudentProfile.query.filter_by(student_id=student_id).first() is not None:
        raise ServiceError("Profile has already been set up", status_code=409)

    _ensure_email_unique(cleaned_data["email"], exclude_student_id=student_id)

    profile = StudentProfile(student_id=student_id, **cleaned_data)
    student.is_profile_completed = True
    db.session.add(profile)
    db.session.commit()
    return profile.to_dict()


def update_student_profile(student_id: int, cleaned_data: dict) -> dict:
    """Update fields on an existing student profile."""
    _get_active_student(student_id)
    profile = StudentProfile.query.filter_by(student_id=student_id).first()
    if profile is None:
        raise ServiceError("Profile setup has not been completed yet", status_code=404)

    if not cleaned_data:
        raise ServiceError("At least one valid profile field must be provided", status_code=400)

    if "email" in cleaned_data:
        _ensure_email_unique(cleaned_data["email"], exclude_student_id=student_id)

    for key, value in cleaned_data.items():
        setattr(profile, key, value)

    db.session.commit()
    return profile.to_dict()


def _safe_resolve_inside(base_dir: str, relative_or_name: str) -> str:
    """Resolve a target file path and guarantee it remains inside base_dir."""
    base_real = os.path.realpath(base_dir)
    candidate_real = os.path.realpath(os.path.join(base_real, relative_or_name))
    if not candidate_real.startswith(base_real + os.sep):
        raise ServiceError("Invalid file path", status_code=400)
    return candidate_real


def upload_student_resume(
    student_id: int,
    file_storage: FileStorage | None,
    resume_folder: str,
    max_bytes: int,
) -> dict:
    """Validate, securely store, and record a student's resume upload."""
    _get_active_student(student_id)
    profile = StudentProfile.query.filter_by(student_id=student_id).first()
    if profile is None:
        raise ServiceError("Complete profile setup before uploading a resume", status_code=404)

    if file_storage is None or not file_storage.filename:
        raise ServiceError(
            "Resume file is required",
            status_code=400,
            errors={"resume": "Attach a .pdf, .doc, or .docx file under the 'resume' field"},
        )

    safe_original = secure_filename(os.path.basename(file_storage.filename))
    if not safe_original:
        raise ServiceError(
            "Invalid resume filename",
            status_code=400,
            errors={"resume": "Filename contains no valid characters"},
        )

    _, ext = os.path.splitext(safe_original)
    ext = ext.lower()
    if ext not in ALLOWED_MIME_MAP:
        raise ServiceError(
            "Unsupported file type",
            status_code=400,
            errors={"resume": "Only .pdf, .doc, and .docx files are allowed"},
        )

    file_bytes = file_storage.read()
    size_bytes = len(file_bytes)
    if size_bytes == 0:
        raise ServiceError(
            "Uploaded file is empty",
            status_code=400,
            errors={"resume": "Empty files cannot be uploaded"},
        )
    if size_bytes > max_bytes:
        raise ServiceError("Uploaded file exceeds maximum allowed size", status_code=413)

    if not any(file_bytes.startswith(sig) for sig in MAGIC_SIGNATURES[ext]):
        raise ServiceError(
            "File content does not match the allowed resume format",
            status_code=400,
            errors={"resume": f"Invalid {ext} file content"},
        )

    os.makedirs(resume_folder, exist_ok=True)
    stored_filename = f"student_{student_id}_{uuid.uuid4().hex}{ext}"
    dest_path = _safe_resolve_inside(resume_folder, stored_filename)

    previous_path = profile.resume_path
    with open(dest_path, "wb") as fh:
        fh.write(file_bytes)

    now = utcnow_naive()
    profile.resume_filename = safe_original[:255]
    profile.resume_path = stored_filename
    profile.resume_mime_type = ALLOWED_MIME_MAP[ext]
    profile.resume_size_bytes = size_bytes
    profile.resume_uploaded_at = now
    db.session.commit()

    # Safely clean up replaced resume file if it existed inside resume_folder
    if previous_path and previous_path != stored_filename:
        try:
            old_abs = _safe_resolve_inside(resume_folder, os.path.basename(previous_path))
            if os.path.isfile(old_abs):
                os.remove(old_abs)
        except OSError:
            pass

    return {
        "resume_filename": profile.resume_filename,
        "resume_mime_type": profile.resume_mime_type,
        "resume_size_bytes": int(profile.resume_size_bytes),
        "resume_uploaded_at": format_utc(profile.resume_uploaded_at),
    }


def get_student_resume_file(student_id: int, resume_folder: str) -> tuple[str, StudentProfile]:
    """Safely resolve the authenticated student's uploaded resume for download."""
    _get_active_student(student_id)
    profile = StudentProfile.query.filter_by(student_id=student_id).first()
    if profile is None or not profile.resume_path:
        raise ServiceError("No resume uploaded", status_code=404)

    abs_path = _safe_resolve_inside(resume_folder, os.path.basename(profile.resume_path))
    if not os.path.isfile(abs_path):
        raise ServiceError("Resume file not found on server", status_code=404)
    return abs_path, profile
