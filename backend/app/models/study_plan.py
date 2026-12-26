from app.extensions import db
from app.models.student import UNSIGNED_BIGINT, format_utc, utcnow_naive
from app.models.student_profile import UNSIGNED_INT

STUDY_PLAN_DURATIONS = ("weekly", "monthly")


class StudyPlan(db.Model):
    """AI-generated personalized placement preparation study plan stored per student."""

    __tablename__ = "study_plans"

    plan_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    student_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey("students.student_id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
        index=True,
    )
    duration_type = db.Column(
        db.Enum(
            *STUDY_PLAN_DURATIONS,
            name="study_plan_duration_enum",
            create_constraint=True,
        ),
        nullable=False,
    )
    title = db.Column(db.String(200), nullable=False)
    summary = db.Column(db.Text, nullable=False)
    model_name = db.Column(db.String(100), nullable=False)
    plan_data = db.Column(db.JSON, nullable=False)
    completed_activities = db.Column(db.JSON, nullable=False, default=list)
    total_activities = db.Column(UNSIGNED_INT, nullable=False, default=0)
    completed_count = db.Column(UNSIGNED_INT, nullable=False, default=0)
    completion_percentage = db.Column(db.Numeric(5, 2), nullable=False, default=0.0)
    weak_areas = db.Column(db.JSON, nullable=True)
    recommendations = db.Column(db.JSON, nullable=True)
    student_snapshot = db.Column(db.JSON, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow_naive, onupdate=utcnow_naive
    )

    __table_args__ = (
        db.Index("idx_study_plans_student_created", "student_id", "created_at"),
    )

    def to_dict(self, include_details: bool = True) -> dict:
        """Serialize study plan for API responses."""
        payload = {
            "plan_id": int(self.plan_id),
            "student_id": int(self.student_id),
            "duration_type": self.duration_type,
            "title": self.title,
            "summary": self.summary,
            "model_name": self.model_name,
            "total_activities": int(self.total_activities or 0),
            "completed_count": int(self.completed_count or 0),
            "completion_percentage": round(float(self.completion_percentage or 0.0), 1),
            "created_at": format_utc(self.created_at),
            "updated_at": format_utc(self.updated_at),
        }
        if include_details:
            payload["plan_data"] = self.plan_data or {}
            payload["completed_activities"] = list(self.completed_activities or [])
            payload["weak_areas"] = list(self.weak_areas or [])
            payload["recommendations"] = list(self.recommendations or [])
            payload["student_snapshot"] = self.student_snapshot or {}
        return payload
