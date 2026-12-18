from datetime import date

from app.extensions import db
from app.models.student import UNSIGNED_BIGINT, format_utc, utcnow_naive
from app.models.student_profile import UNSIGNED_INT

GOAL_TYPES = ("Daily", "Weekly", "Monthly")
GOAL_STATUSES = ("Not Started", "In Progress", "Completed", "Missed")


class Goal(db.Model):
    """Daily, weekly, or monthly placement preparation goal belonging to a student."""

    __tablename__ = "goals"

    goal_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    student_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey("students.student_id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
        index=True,
    )
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    goal_type = db.Column(
        db.Enum(*GOAL_TYPES, name="goal_type_enum", create_constraint=True),
        nullable=False,
    )
    target_value = db.Column(UNSIGNED_INT, nullable=False)
    current_progress = db.Column(UNSIGNED_INT, nullable=False, default=0)
    start_date = db.Column(db.Date, nullable=False)
    deadline = db.Column(db.Date, nullable=False)
    status = db.Column(
        db.Enum(*GOAL_STATUSES, name="goal_status_enum", create_constraint=True),
        nullable=False,
        default="Not Started",
    )
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow_naive, onupdate=utcnow_naive
    )

    progress_history = db.relationship(
        "GoalProgressHistory",
        back_populates="goal",
        order_by="desc(GoalProgressHistory.logged_at), desc(GoalProgressHistory.progress_id)",
        cascade="all, delete-orphan",
    )

    def compute_completion_percentage(self) -> float:
        """Return completion percentage capped at 100.0, safely handling zero/invalid targets."""
        if not self.target_value or int(self.target_value) <= 0:
            return 0.0
        pct = (int(self.current_progress) / int(self.target_value)) * 100.0
        return min(round(pct, 2), 100.0)

    def is_overdue(self) -> bool:
        """Return True when the goal is incomplete and past its deadline or marked Missed."""
        if self.status == "Completed":
            return False
        return self.status == "Missed" or self.deadline < date.today()

    def to_dict(self, include_history: bool = False) -> dict:
        """Serialize goal fields matching API_CONTRACT.md."""
        payload = {
            "goal_id": int(self.goal_id),
            "student_id": int(self.student_id),
            "title": self.title,
            "description": self.description,
            "goal_type": self.goal_type,
            "target_value": int(self.target_value),
            "current_progress": int(self.current_progress),
            "completion_percentage": self.compute_completion_percentage(),
            "start_date": self.start_date.isoformat(),
            "deadline": self.deadline.isoformat(),
            "status": self.status,
            "is_overdue": self.is_overdue(),
            "created_at": format_utc(self.created_at),
            "updated_at": format_utc(self.updated_at),
        }
        if include_history:
            payload["progress_history"] = [
                entry.to_dict() for entry in self.progress_history
            ]
        return payload


class GoalProgressHistory(db.Model):
    """Audit log of incremental progress updates applied to a goal."""

    __tablename__ = "goal_progress_history"

    progress_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    goal_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey("goals.goal_id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
        index=True,
    )
    student_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey("students.student_id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
        index=True,
    )
    progress_increment = db.Column(db.Integer, nullable=False)
    progress_value_after = db.Column(UNSIGNED_INT, nullable=False)
    notes = db.Column(db.String(500), nullable=True)
    logged_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)

    goal = db.relationship("Goal", back_populates="progress_history")

    def to_dict(self) -> dict:
        """Serialize progress log entry matching API_CONTRACT.md."""
        return {
            "progress_id": int(self.progress_id),
            "goal_id": int(self.goal_id),
            "progress_increment": int(self.progress_increment),
            "progress_value_after": int(self.progress_value_after),
            "notes": self.notes,
            "logged_at": format_utc(self.logged_at),
        }
