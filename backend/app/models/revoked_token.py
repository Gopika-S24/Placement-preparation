from app.extensions import db
from app.models.student import UNSIGNED_BIGINT, utcnow_naive


class RevokedToken(db.Model):
    """Persisted JWT blocklist entries created on logout."""

    __tablename__ = "revoked_tokens"

    token_id = db.Column(UNSIGNED_BIGINT, primary_key=True, autoincrement=True)
    jti = db.Column(db.String(64), unique=True, nullable=False)
    student_id = db.Column(
        UNSIGNED_BIGINT,
        db.ForeignKey("students.student_id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
    )
    revoked_at = db.Column(db.DateTime, nullable=False, default=utcnow_naive)
    expires_at = db.Column(db.DateTime, nullable=False)
