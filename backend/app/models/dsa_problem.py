from app.extensions import db
from app.models.student import UNSIGNED_BIGINT, format_utc, utcnow_naive

DSA_PLATFORMS = (
    "LeetCode",
    "GeeksforGeeks",
    "HackerRank",
    "Codeforces",
    "CodeChef",
    "InterviewBit",
    "Other",
)

DSA_DIFFICULTIES = ("Easy", "Medium", "Hard")

DSA_TOPICS = (
    "Arrays",
    "Strings",
    "Linked List",
    "Linked Lists",
    "Stacks",
    "Queues",
    "Stacks & Queues",
    "Trees",
    "Binary Search Trees",
    "Graphs",
    "Dynamic Programming",
    "Backtracking",
    "Recursion & Backtracking",
    "Greedy",
    "Binary Search",
    "Sliding Window",
    "Two Pointers",
    "Heaps",
    "Heap / Priority Queue",
    "Hashing",
    "Tries",
    "Bit Manipulation",
    "Math",
    "Sorting",
    "Searching",
    "Sorting & Searching",
    "Other",
)

DSA_STATUSES = ("Solved", "Attempted", "Revisit", "Todo")


class DSAProblem(db.Model):
    """DSA problem tracking record belonging to a student."""

    __tablename__ = "dsa_problems"

    problem_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    student_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey("students.student_id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
        index=True,
    )
    title = db.Column(db.String(200), nullable=False)
    platform = db.Column(
        db.Enum(*DSA_PLATFORMS, name="dsa_platform_enum", create_constraint=True),
        nullable=False,
    )
    problem_url = db.Column(db.String(500), nullable=True)
    difficulty = db.Column(
        db.Enum(*DSA_DIFFICULTIES, name="dsa_difficulty_enum", create_constraint=True),
        nullable=False,
    )
    topic = db.Column(
        db.Enum(*DSA_TOPICS, name="dsa_topic_enum", create_constraint=True),
        nullable=False,
    )
    solving_status = db.Column(
        db.Enum(*DSA_STATUSES, name="dsa_status_enum", create_constraint=True),
        nullable=False,
        default="Solved",
    )
    solving_date = db.Column(db.Date, nullable=True)
    notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow_naive, onupdate=utcnow_naive
    )

    def to_dict(self) -> dict:
        """Serialize DSA problem fields matching API_CONTRACT.md."""
        return {
            "problem_id": int(self.problem_id),
            "student_id": int(self.student_id),
            "title": self.title,
            "platform": self.platform,
            "problem_url": self.problem_url,
            "difficulty": self.difficulty,
            "topic": self.topic,
            "solving_status": self.solving_status,
            "solving_date": (
                self.solving_date.isoformat() if self.solving_date is not None else None
            ),
            "notes": self.notes,
            "created_at": format_utc(self.created_at),
            "updated_at": format_utc(self.updated_at),
        }
