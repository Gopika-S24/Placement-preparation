from app.extensions import db
from app.models.student import UNSIGNED_BIGINT, format_utc, utcnow_naive

PROJECT_STATUSES = ("Planned", "In Progress", "Completed", "On Hold")

project_skills = db.Table(
    "project_skills",
    db.Column(
        "project_id",
        UNSIGNED_BIGINT,
        db.ForeignKey("projects.project_id", ondelete="CASCADE", onupdate="CASCADE"),
        primary_key=True,
    ),
    db.Column(
        "skill_id",
        UNSIGNED_BIGINT,
        db.ForeignKey("technical_skills.skill_id", ondelete="CASCADE", onupdate="CASCADE"),
        primary_key=True,
    ),
    db.Column("created_at", db.DateTime, nullable=False, default=utcnow_naive),
)


class Project(db.Model):
    """Portfolio or academic project record belonging to a student."""

    __tablename__ = "projects"

    project_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    student_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey("students.student_id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
        index=True,
    )
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    technologies_used = db.Column(db.JSON, nullable=False)
    github_url = db.Column(db.String(500), nullable=True)
    deployment_url = db.Column(db.String(500), nullable=True)
    project_status = db.Column(
        db.Enum(*PROJECT_STATUSES, name="project_status_enum", create_constraint=True),
        nullable=False,
        default="In Progress",
    )
    start_date = db.Column(db.Date, nullable=False)
    completion_date = db.Column(db.Date, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow_naive, onupdate=utcnow_naive
    )

    skills = db.relationship(
        "TechnicalSkill",
        secondary=project_skills,
        lazy="selectin",
    )

    def to_dict(self) -> dict:
        """Serialize project fields matching API_CONTRACT.md."""
        return {
            "project_id": int(self.project_id),
            "student_id": int(self.student_id),
            "title": self.title,
            "description": self.description,
            "technologies_used": list(self.technologies_used or []),
            "github_url": self.github_url,
            "deployment_url": self.deployment_url,
            "project_status": self.project_status,
            "start_date": self.start_date.isoformat(),
            "completion_date": (
                self.completion_date.isoformat()
                if self.completion_date is not None
                else None
            ),
            "linked_skills": [skill.to_summary_dict() for skill in self.skills],
            "created_at": format_utc(self.created_at),
            "updated_at": format_utc(self.updated_at),
        }
