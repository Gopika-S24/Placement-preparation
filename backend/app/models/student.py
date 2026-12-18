from datetime import datetime, timezone

from sqlalchemy.dialects.mysql import BIGINT
from werkzeug.security import check_password_hash, generate_password_hash

from app.extensions import db


def utcnow_naive() -> datetime:
    """Return current UTC datetime without tzinfo for MySQL DATETIME compatibility."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def format_utc(dt: datetime | None) -> str | None:
    """Format a datetime as ISO 8601 UTC string ending in Z."""
    if dt is None:
        return None
    return dt.strftime("%Y-%m-%dT%H:%M:%SZ")


UNSIGNED_BIGINT = BIGINT(unsigned=True).with_variant(db.Integer, "sqlite")


class Student(db.Model):
    """Authentication credentials and account state for a student."""

    __tablename__ = "students"

    student_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    is_profile_completed = db.Column(db.Boolean, nullable=False, default=False)
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    last_login_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow_naive, onupdate=utcnow_naive
    )

    profile = db.relationship(
        "StudentProfile",
        back_populates="student",
        uselist=False,
        cascade="all, delete-orphan",
    )

    def set_password(self, raw_password: str) -> None:
        """Hash and store the student's password using Werkzeug."""
        self.password_hash = generate_password_hash(raw_password)

    def check_password(self, raw_password: str) -> bool:
        """Verify a candidate password against the stored hash."""
        return check_password_hash(self.password_hash, raw_password)

    def to_dict(self, include_login_meta: bool = False) -> dict:
        """Serialize student fields without exposing sensitive credentials."""
        payload = {
            "student_id": int(self.student_id),
            "username": self.username,
            "is_profile_completed": bool(self.is_profile_completed),
        }
        if include_login_meta:
            payload["is_active"] = bool(self.is_active)
            payload["last_login_at"] = format_utc(self.last_login_at)
        payload["created_at"] = format_utc(self.created_at)
        return payload
