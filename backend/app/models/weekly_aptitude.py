from app.extensions import db
from app.models.aptitude_test import APTITUDE_CATEGORIES
from app.models.student import UNSIGNED_BIGINT, format_utc, utcnow_naive
from app.models.student_profile import UNSIGNED_INT

CHALLENGE_DIFFICULTIES = ("Easy", "Medium", "Hard")
CHALLENGE_OPTION_KEYS = ("A", "B", "C", "D")
ATTEMPT_STATUSES = ("in_progress", "submitted", "timed_out")
CHALLENGE_STATUSES = ("published", "draft")


class WeeklyAptitudeChallenge(db.Model):
    """Shared weekly aptitude challenge published once per week for all students."""

    __tablename__ = "weekly_aptitude_challenges"

    challenge_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    week_key = db.Column(db.String(16), unique=True, nullable=False, index=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    week_start_date = db.Column(db.Date, nullable=False)
    week_end_date = db.Column(db.Date, nullable=False)
    total_questions = db.Column(UNSIGNED_INT, nullable=False, default=20)
    marks_per_question = db.Column(UNSIGNED_INT, nullable=False, default=5)
    total_marks = db.Column(UNSIGNED_INT, nullable=False, default=100)
    time_limit_minutes = db.Column(UNSIGNED_INT, nullable=False, default=30)
    categories = db.Column(db.JSON, nullable=False)
    generation_mode = db.Column(db.String(50), nullable=False, default="curated_bank")
    ai_provider = db.Column(db.String(50), nullable=True)
    status = db.Column(
        db.Enum(*CHALLENGE_STATUSES, name="weekly_challenge_status_enum", create_constraint=True),
        nullable=False,
        default="published",
    )
    published_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow_naive, onupdate=utcnow_naive
    )

    __table_args__ = (
        db.CheckConstraint("week_end_date > week_start_date", name="chk_wac_dates"),
        db.CheckConstraint("total_questions > 0", name="chk_wac_total_questions"),
        db.CheckConstraint("total_marks > 0", name="chk_wac_total_marks"),
        db.CheckConstraint("time_limit_minutes > 0", name="chk_wac_time_limit"),
        db.Index("idx_wac_dates", "week_start_date", "week_end_date"),
    )

    questions = db.relationship(
        "WeeklyAptitudeQuestion",
        backref="challenge",
        lazy="selectin",
        cascade="all, delete-orphan",
        order_by="WeeklyAptitudeQuestion.question_order.asc()",
    )
    attempts = db.relationship(
        "WeeklyAptitudeAttempt",
        backref="challenge",
        lazy="dynamic",
        cascade="all, delete-orphan",
    )

    def to_dict(self) -> dict:
        """Serialize public challenge metadata."""
        return {
            "challenge_id": int(self.challenge_id),
            "week_key": self.week_key,
            "title": self.title,
            "description": self.description,
            "week_start_date": self.week_start_date.isoformat(),
            "week_end_date": self.week_end_date.isoformat(),
            "total_questions": int(self.total_questions),
            "marks_per_question": int(self.marks_per_question),
            "total_marks": int(self.total_marks),
            "time_limit_minutes": int(self.time_limit_minutes),
            "categories": list(self.categories or APTITUDE_CATEGORIES),
            "generation_mode": self.generation_mode,
            "status": self.status,
            "published_at": format_utc(self.published_at),
            "created_at": format_utc(self.created_at),
            "updated_at": format_utc(self.updated_at),
        }


class WeeklyAptitudeQuestion(db.Model):
    """Individual multiple-choice question belonging to a weekly aptitude challenge."""

    __tablename__ = "weekly_aptitude_questions"

    question_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    challenge_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey(
            "weekly_aptitude_challenges.challenge_id",
            ondelete="CASCADE",
            onupdate="CASCADE",
        ),
        nullable=False,
        index=True,
    )
    question_order = db.Column(UNSIGNED_INT, nullable=False)
    category = db.Column(
        db.Enum(*APTITUDE_CATEGORIES, name="waq_category_enum", create_constraint=True),
        nullable=False,
    )
    difficulty = db.Column(
        db.Enum(*CHALLENGE_DIFFICULTIES, name="waq_difficulty_enum", create_constraint=True),
        nullable=False,
    )
    question_text = db.Column(db.Text, nullable=False)
    question_hash = db.Column(db.String(64), nullable=False, index=True)
    option_a = db.Column(db.String(500), nullable=False)
    option_b = db.Column(db.String(500), nullable=False)
    option_c = db.Column(db.String(500), nullable=False)
    option_d = db.Column(db.String(500), nullable=False)
    correct_option = db.Column(
        db.Enum(*CHALLENGE_OPTION_KEYS, name="waq_correct_option_enum", create_constraint=True),
        nullable=False,
    )
    explanation = db.Column(db.Text, nullable=False)
    marks = db.Column(UNSIGNED_INT, nullable=False, default=5)
    source_name = db.Column(db.String(160), nullable=False, default="Original Placement Aptitude Bank")
    source_url = db.Column(db.String(500), nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow_naive, onupdate=utcnow_naive
    )

    __table_args__ = (
        db.UniqueConstraint("challenge_id", "question_order", name="uq_waq_challenge_order"),
    )

    def to_test_dict(self) -> dict:
        """Serialize question for active test-taking WITHOUT exposing answer or explanation."""
        return {
            "question_id": int(self.question_id),
            "challenge_id": int(self.challenge_id),
            "question_order": int(self.question_order),
            "category": self.category,
            "difficulty": self.difficulty,
            "question_text": self.question_text,
            "options": {
                "A": self.option_a,
                "B": self.option_b,
                "C": self.option_c,
                "D": self.option_d,
            },
            "marks": int(self.marks),
        }

    def to_review_dict(self) -> dict:
        """Serialize question WITH correct option, explanation, and source for post-submission review."""
        base = self.to_test_dict()
        base.update(
            {
                "correct_option": self.correct_option,
                "explanation": self.explanation,
                "source_name": self.source_name,
                "source_url": self.source_url,
            }
        )
        return base


class WeeklyAptitudeAttempt(db.Model):
    """Private student attempt and graded summary for one weekly aptitude challenge."""

    __tablename__ = "weekly_aptitude_attempts"

    attempt_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    challenge_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey(
            "weekly_aptitude_challenges.challenge_id",
            ondelete="CASCADE",
            onupdate="CASCADE",
        ),
        nullable=False,
        index=True,
    )
    student_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey("students.student_id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
        index=True,
    )
    status = db.Column(
        db.Enum(*ATTEMPT_STATUSES, name="waa_status_enum", create_constraint=True),
        nullable=False,
        default="in_progress",
    )
    started_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    expires_at = db.Column(db.DateTime, nullable=False)
    submitted_at = db.Column(db.DateTime, nullable=True)
    time_taken_seconds = db.Column(UNSIGNED_INT, nullable=False, default=0)
    total_questions = db.Column(UNSIGNED_INT, nullable=False, default=20)
    correct_answers = db.Column(UNSIGNED_INT, nullable=False, default=0)
    incorrect_answers = db.Column(UNSIGNED_INT, nullable=False, default=0)
    unattempted_questions = db.Column(UNSIGNED_INT, nullable=False, default=0)
    score = db.Column(db.Numeric(6, 2), nullable=False, default=0.00)
    max_score = db.Column(db.Numeric(6, 2), nullable=False, default=100.00)
    accuracy_percentage = db.Column(db.Numeric(5, 2), nullable=False, default=0.00)
    category_breakdown = db.Column(db.JSON, nullable=True)
    difficulty_breakdown = db.Column(db.JSON, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow_naive, onupdate=utcnow_naive
    )

    __table_args__ = (
        db.UniqueConstraint("challenge_id", "student_id", name="uq_waa_challenge_student"),
    )

    answers = db.relationship(
        "WeeklyAptitudeAnswer",
        backref="attempt",
        lazy="selectin",
        cascade="all, delete-orphan",
    )

    def remaining_seconds(self) -> int:
        """Return non-negative remaining seconds until test expiration."""
        if self.status != "in_progress":
            return 0
        delta = (self.expires_at - utcnow_naive()).total_seconds()
        return max(0, int(delta))

    def performance_status(self) -> str:
        """Return human-readable performance tier based on accuracy/score percentage."""
        if self.status == "in_progress":
            return "In Progress"
        max_sc = float(self.max_score or 100.0)
        score_pct = (float(self.score or 0.0) / max_sc) * 100.0 if max_sc > 0 else 0.0
        if score_pct >= 80.0:
            return "Strong"
        if score_pct >= 55.0:
            return "Good"
        return "Needs Practice"

    def to_dict(self) -> dict:
        """Serialize attempt summary safely."""
        return {
            "attempt_id": int(self.attempt_id),
            "challenge_id": int(self.challenge_id),
            "student_id": int(self.student_id),
            "status": self.status,
            "started_at": format_utc(self.started_at),
            "expires_at": format_utc(self.expires_at),
            "submitted_at": format_utc(self.submitted_at),
            "remaining_seconds": self.remaining_seconds(),
            "time_taken_seconds": int(self.time_taken_seconds),
            "total_questions": int(self.total_questions),
            "correct_answers": int(self.correct_answers),
            "incorrect_answers": int(self.incorrect_answers),
            "attempted_questions": int(self.correct_answers) + int(self.incorrect_answers),
            "unattempted_questions": int(self.unattempted_questions),
            "score": float(self.score),
            "max_score": float(self.max_score),
            "accuracy_percentage": float(self.accuracy_percentage),
            "performance_status": self.performance_status(),
            "category_breakdown": self.category_breakdown or [],
            "difficulty_breakdown": self.difficulty_breakdown or [],
        }


class WeeklyAptitudeAnswer(db.Model):
    """Student answer and review-flag record for a single weekly challenge question."""

    __tablename__ = "weekly_aptitude_answers"

    answer_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    attempt_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey(
            "weekly_aptitude_attempts.attempt_id",
            ondelete="CASCADE",
            onupdate="CASCADE",
        ),
        nullable=False,
        index=True,
    )
    question_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey(
            "weekly_aptitude_questions.question_id",
            ondelete="CASCADE",
            onupdate="CASCADE",
        ),
        nullable=False,
        index=True,
    )
    selected_option = db.Column(
        db.Enum(*CHALLENGE_OPTION_KEYS, name="waans_selected_option_enum", create_constraint=True),
        nullable=True,
    )
    marked_for_review = db.Column(db.Boolean, nullable=False, default=False)
    is_correct = db.Column(db.Boolean, nullable=False, default=False)
    marks_awarded = db.Column(db.Numeric(6, 2), nullable=False, default=0.00)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow_naive, onupdate=utcnow_naive
    )

    __table_args__ = (
        db.UniqueConstraint("attempt_id", "question_id", name="uq_waans_attempt_question"),
    )
