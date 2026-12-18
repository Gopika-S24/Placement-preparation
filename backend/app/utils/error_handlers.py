from flask import Flask, jsonify
from werkzeug.exceptions import HTTPException


def success_response(message: str, data=None, meta=None, status_code: int = 200):
    """Build a standardized JSON success response."""
    payload = {
        "success": True,
        "message": message,
    }
    if data is not None:
        payload["data"] = data
    if meta is not None:
        payload["meta"] = meta
    return jsonify(payload), status_code


def error_response(message: str, errors=None, status_code: int = 400):
    """Build a standardized JSON error response."""
    payload = {
        "success": False,
        "message": message,
    }
    if errors:
        payload["errors"] = errors
    return jsonify(payload), status_code


def register_error_handlers(app: Flask) -> None:
    """Register centralized HTTP and unexpected exception handlers."""
    from app.services.auth_service import ServiceError

    @app.errorhandler(ServiceError)
    def handle_service_error(err: ServiceError):
        return error_response(err.message, errors=err.errors, status_code=err.status_code)

    @app.errorhandler(400)
    def handle_bad_request(err):
        return error_response(getattr(err, "description", "Bad request"), status_code=400)

    @app.errorhandler(401)
    def handle_unauthorized(err):
        return error_response("Authentication required", status_code=401)

    @app.errorhandler(403)
    def handle_forbidden(err):
        return error_response(
            "You do not have permission to access this resource", status_code=403
        )

    @app.errorhandler(404)
    def handle_not_found(err):
        return error_response("Resource not found", status_code=404)

    @app.errorhandler(405)
    def handle_method_not_allowed(err):
        return error_response("HTTP method not allowed", status_code=405)

    @app.errorhandler(413)
    def handle_payload_too_large(err):
        return error_response(
            "Uploaded file exceeds maximum allowed size", status_code=413
        )

    @app.errorhandler(422)
    def handle_unprocessable(err):
        return error_response("Unprocessable entity", status_code=422)

    @app.errorhandler(HTTPException)
    def handle_http_exception(err: HTTPException):
        return error_response(err.description or err.name, status_code=err.code or 500)

    @app.errorhandler(Exception)
    def handle_unexpected_exception(err: Exception):
        app.logger.exception("Unhandled exception: %s", err)
        return error_response("Internal server error", status_code=500)
