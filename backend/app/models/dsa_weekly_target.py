from app.extensions import db
from app.models.dsa_problem import DSA_TOPICS
from app.models.student import UNSIGNED_BIGINT, format_utc, utcnow_naive
from app.models.student_profile import UNSIGNED_INT


class DSAWeeklyTarget(db.Model):
    """Weekly topic-wise solving target set by a student."""

    __tablename__ = "dsa_weekly_targets"

    target_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    student_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey("students.student_id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
        index=True,
    )
    topic = db.Column(
        db.Enum(*DSA_TOPICS, name="dsa_weekly_target_topic_enum", create_constraint=True),
        nullable=False,
    )
    target_count = db.Column(UNSIGNED_INT, nullable=False)
    week_start_date = db.Column(db.Date, nullable=False)
    week_end_date = db.Column(db.Date, nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow_naive, onupdate=utcnow_naive
    )

    __table_args__ = (
        db.UniqueConstraint(
            "student_id",
            "topic",
            "week_start_date",
            "week_end_date",
            name="uq_dsa_weekly_target_student_topic_week",
        ),
        db.CheckConstraint("target_count > 0", name="chk_dsa_weekly_target_count"),
        db.CheckConstraint(
            "week_end_date > week_start_date", name="chk_dsa_weekly_target_dates"
        ),
    )

    def to_dict(self, solved_count: int = 0) -> dict:
        """Serialize weekly target with live-computed weekly progress."""
        target_val = int(self.target_count or 0)
        solved_val = max(int(solved_count or 0), 0)
        if target_val > 0:
            raw_pct = round((solved_val / target_val) * 100.0, 1)
            if raw_pct.is_integer():
                raw_pct = int(raw_pct)
        else:
            raw_pct = 0

        completion_pct = min(float(raw_pct), 100.0)
        if completion_pct.is_integer():
            completion_pct = int(completion_pct)

        return {
            "target_id": int(self.target_id),
            "student_id": int(self.student_id),
            "topic": self.topic,
            "target_count": target_val,
            "solved_count": solved_val,
            "completion_percentage": completion_pct,
            "is_exceeded": solved_val > target_val,
            "exceeded_by": max(solved_val - target_val, 0),
            "week_start_date": self.week_start_date.isoformat(),
            "week_end_date": self.week_end_date.isoformat(),
            "created_at": format_utc(self.created_at),
            "updated_at": format_utc(self.updated_at),
        }
