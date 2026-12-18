from sqlalchemy.dialects.mysql import BIGINT, INTEGER, SMALLINT

from app.extensions import db
from app.models.student import UNSIGNED_BIGINT, format_utc, utcnow_naive

UNSIGNED_SMALLINT = SMALLINT(unsigned=True).with_variant(db.Integer, "sqlite")
UNSIGNED_INT = INTEGER(unsigned=True).with_variant(db.Integer, "sqlite")


class StudentProfile(db.Model):
    """Academic, technical, coding handles, and resume metadata for a student."""

    __tablename__ = "student_profiles"

    profile_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    student_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey("students.student_id", ondelete="CASCADE", onupdate="CASCADE"),
        unique=True,
        nullable=False,
    )
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False)
    phone = db.Column(db.String(20), nullable=True)
    college_name = db.Column(db.String(180), nullable=False)
    degree = db.Column(db.String(100), nullable=False)
    branch = db.Column(db.String(100), nullable=False)
    graduation_year = db.Column(UNSIGNED_SMALLINT, nullable=False)
    cgpa = db.Column(db.Numeric(4, 2), nullable=True)
    target_role = db.Column(db.String(120), nullable=True)
    preferred_language = db.Column(db.String(50), nullable=True)
    bio = db.Column(db.Text, nullable=True)
    leetcode_username = db.Column(db.String(80), nullable=True)
    github_url = db.Column(db.String(255), nullable=True)
    linkedin_url = db.Column(db.String(255), nullable=True)
    portfolio_url = db.Column(db.String(255), nullable=True)
    resume_filename = db.Column(db.String(255), nullable=True)
    resume_path = db.Column(db.String(500), nullable=True)
    resume_mime_type = db.Column(db.String(100), nullable=True)
    resume_size_bytes = db.Column(UNSIGNED_INT, nullable=True)
    resume_uploaded_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow_naive, onupdate=utcnow_naive
    )

    student = db.relationship("Student", back_populates="profile")

    def to_dict(self) -> dict:
        """Serialize profile information matching API_CONTRACT.md."""
        return {
            "profile_id": int(self.profile_id),
            "student_id": int(self.student_id),
            "username": self.student.username if self.student else None,
            "is_profile_completed": (
                bool(self.student.is_profile_completed) if self.student else True
            ),
            "full_name": self.full_name,
            "email": self.email,
            "phone": self.phone,
            "college_name": self.college_name,
            "degree": self.degree,
            "branch": self.branch,
            "graduation_year": int(self.graduation_year),
            "cgpa": float(self.cgpa) if self.cgpa is not None else None,
            "target_role": self.target_role,
            "preferred_language": self.preferred_language,
            "bio": self.bio,
            "leetcode_username": self.leetcode_username,
            "github_url": self.github_url,
            "linkedin_url": self.linkedin_url,
            "portfolio_url": self.portfolio_url,
            "resume_filename": self.resume_filename,
            "resume_mime_type": self.resume_mime_type,
            "resume_size_bytes": (
                int(self.resume_size_bytes)
                if self.resume_size_bytes is not None
                else None
            ),
            "resume_uploaded_at": format_utc(self.resume_uploaded_at),
            "created_at": format_utc(self.created_at),
            "updated_at": format_utc(self.updated_at),
        }
