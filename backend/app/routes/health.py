from flask import Blueprint, jsonify

health_bp = Blueprint("health", __name__, url_prefix="/api")


@health_bp.get("/health")
def health_check():
    """Return service health status."""
    return (
        jsonify(
            {
                "success": True,
                "message": "Backend is running",
            }
        ),
        200,
    )
