from app.extensions import db
from app.models.student import UNSIGNED_BIGINT, format_utc, utcnow_naive

INTERVIEW_TYPES = (
    "Technical",
    "DSA & Coding",
    "System Design",
    "HR",
    "Behavioral",
    "Full Loop",
)


class MockInterview(db.Model):
    """Mock interview evaluation and scorecard record belonging to a student."""

    __tablename__ = "mock_interviews"

    interview_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    student_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey("students.student_id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
        index=True,
    )
    interview_date = db.Column(db.Date, nullable=False)
    company_name = db.Column(db.String(150), nullable=False)
    interview_type = db.Column(
        db.Enum(*INTERVIEW_TYPES, name="interview_type_enum", create_constraint=True),
        nullable=False,
    )
    technical_score = db.Column(db.Numeric(4, 2), nullable=False)
    problem_solving_score = db.Column(db.Numeric(4, 2), nullable=False)
    communication_score = db.Column(db.Numeric(4, 2), nullable=False)
    hr_score = db.Column(db.Numeric(4, 2), nullable=False)
    feedback = db.Column(db.Text, nullable=True)
    improvement_notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow_naive, onupdate=utcnow_naive
    )

    def compute_overall_score(self) -> float:
        """Return the average of the four evaluation scores rounded to 2 decimal places."""
        total = (
            float(self.technical_score)
            + float(self.problem_solving_score)
            + float(self.communication_score)
            + float(self.hr_score)
        )
        return round(total / 4.0, 2)

    def to_dict(self) -> dict:
        """Serialize mock interview fields matching API_CONTRACT.md."""
        return {
            "interview_id": int(self.interview_id),
            "student_id": int(self.student_id),
            "interview_date": self.interview_date.isoformat(),
            "company_name": self.company_name,
            "interview_type": self.interview_type,
            "technical_score": float(self.technical_score),
            "problem_solving_score": float(self.problem_solving_score),
            "communication_score": float(self.communication_score),
            "hr_score": float(self.hr_score),
            "overall_score": self.compute_overall_score(),
            "feedback": self.feedback,
            "improvement_notes": self.improvement_notes,
            "created_at": format_utc(self.created_at),
            "updated_at": format_utc(self.updated_at),
        }
