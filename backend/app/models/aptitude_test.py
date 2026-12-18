from app.extensions import db
from app.models.student import UNSIGNED_BIGINT, format_utc, utcnow_naive
from app.models.student_profile import UNSIGNED_INT

APTITUDE_CATEGORIES = (
    "Quantitative Aptitude",
    "Logical Reasoning",
    "Verbal Ability",
    "Data Interpretation",
)


class AptitudeTest(db.Model):
    """Aptitude test performance and question breakdown record belonging to a student."""

    __tablename__ = "aptitude_tests"

    test_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    student_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey("students.student_id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
        index=True,
    )
    test_date = db.Column(db.Date, nullable=False)
    category = db.Column(
        db.Enum(*APTITUDE_CATEGORIES, name="aptitude_category_enum", create_constraint=True),
        nullable=False,
    )
    total_questions = db.Column(UNSIGNED_INT, nullable=False)
    correct_answers = db.Column(UNSIGNED_INT, nullable=False)
    incorrect_answers = db.Column(UNSIGNED_INT, nullable=False)
    score = db.Column(db.Numeric(6, 2), nullable=False)
    time_taken = db.Column(UNSIGNED_INT, nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow_naive, onupdate=utcnow_naive
    )

    def attempted_questions(self) -> int:
        """Return total attempted questions (correct + incorrect)."""
        return int(self.correct_answers) + int(self.incorrect_answers)

    def unattempted_questions(self) -> int:
        """Return unattempted questions count."""
        return max(int(self.total_questions) - self.attempted_questions(), 0)

    def compute_accuracy_percentage(self) -> float:
        """Return accuracy as (correct_answers / attempted_questions) * 100, handling 0 attempted."""
        attempted = self.attempted_questions()
        if attempted <= 0:
            return 0.0
        return round((int(self.correct_answers) / attempted) * 100.0, 2)

    def to_dict(self) -> dict:
        """Serialize aptitude test fields matching API_CONTRACT.md."""
        return {
            "test_id": int(self.test_id),
            "student_id": int(self.student_id),
            "test_date": self.test_date.isoformat(),
            "category": self.category,
            "total_questions": int(self.total_questions),
            "correct_answers": int(self.correct_answers),
            "incorrect_answers": int(self.incorrect_answers),
            "attempted_questions": self.attempted_questions(),
            "unattempted_questions": self.unattempted_questions(),
            "score": float(self.score),
            "time_taken": int(self.time_taken),
            "accuracy_percentage": self.compute_accuracy_percentage(),
            "created_at": format_utc(self.created_at),
            "updated_at": format_utc(self.updated_at),
        }
