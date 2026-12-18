from app.extensions import db
from app.models.student import UNSIGNED_BIGINT, format_utc, utcnow_naive

SKILL_CATEGORIES = (
    "Programming Language",
    "Programming Languages",
    "Frontend",
    "Frontend Development",
    "Backend",
    "Backend Development",
    "Database",
    "DevOps & Cloud",
    "Data Science & ML",
    "CS Fundamentals",
    "Tools & Platforms",
    "Tools and Platforms",
    "Other",
)

PROFICIENCY_LEVELS = ("Beginner", "Intermediate", "Advanced", "Expert")


class TechnicalSkill(db.Model):
    """Technical skill and proficiency record belonging to a student."""

    __tablename__ = "technical_skills"

    skill_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    student_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey("students.student_id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
        index=True,
    )
    skill_name = db.Column(db.String(100), nullable=False)
    skill_category = db.Column(
        db.Enum(*SKILL_CATEGORIES, name="skill_category_enum", create_constraint=True),
        nullable=False,
    )
    proficiency_level = db.Column(
        db.Enum(*PROFICIENCY_LEVELS, name="proficiency_level_enum", create_constraint=True),
        nullable=False,
    )
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow_naive, onupdate=utcnow_naive
    )

    __table_args__ = (
        db.UniqueConstraint("student_id", "skill_name", name="uq_student_skill_name"),
    )

    def to_summary_dict(self) -> dict:
        """Compact representation used when embedding linked skills inside projects."""
        return {
            "skill_id": int(self.skill_id),
            "skill_name": self.skill_name,
            "skill_category": self.skill_category,
            "proficiency_level": self.proficiency_level,
        }

    def to_dict(self) -> dict:
        """Serialize technical skill fields matching API_CONTRACT.md."""
        return {
            "skill_id": int(self.skill_id),
            "student_id": int(self.student_id),
            "skill_name": self.skill_name,
            "skill_category": self.skill_category,
            "proficiency_level": self.proficiency_level,
            "created_at": format_utc(self.created_at),
            "updated_at": format_utc(self.updated_at),
        }
