from flask import jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import text

db = SQLAlchemy()
jwt = JWTManager()
migrate = Migrate()
cors = CORS()


def verify_database_connection() -> tuple[bool, str | None]:
    """Execute a lightweight query to verify the SQLAlchemy MySQL connection."""
    try:
        db.session.execute(text("SELECT 1"))
        return True, None
    except Exception as exc:  # pragma: no cover - depends on live DB state
        db.session.rollback()
        return False, str(exc)


def register_jwt_callbacks(jwt_manager: JWTManager) -> None:
    """Register consistent JSON error responses and token revocation checks."""

    @jwt_manager.token_in_blocklist_loader
    def check_if_token_revoked(jwt_header, jwt_payload) -> bool:
        from app.models.revoked_token import RevokedToken

        jti = jwt_payload.get("jti")
        if not jti:
            return True
        return (
            db.session.query(RevokedToken.token_id)
            .filter_by(jti=jti)
            .first()
            is not None
        )

    @jwt_manager.unauthorized_loader
    def handle_missing_token(reason: str):
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Authentication required",
                    "errors": {"authorization": reason},
                }
            ),
            401,
        )

    @jwt_manager.invalid_token_loader
    def handle_invalid_token(reason: str):
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Invalid authentication token",
                    "errors": {"token": reason},
                }
            ),
            401,
        )

    @jwt_manager.expired_token_loader
    def handle_expired_token(jwt_header, jwt_payload):
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Authentication token has expired",
                }
            ),
            401,
        )

    @jwt_manager.revoked_token_loader
    def handle_revoked_token(jwt_header, jwt_payload):
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Authentication token has been revoked",
                }
            ),
            401,
        )
