from datetime import date, timedelta
import importlib
import os

import click
from flask import Flask

from app.config.settings import get_config
from app.extensions import (
    cors,
    db,
    jwt,
    migrate,
    register_jwt_callbacks,
    verify_database_connection,
)
from app.routes import register_blueprints
from app.services.weekly_challenge_service import ensure_challenge_for_week
from app.services.weekly_scheduler import init_weekly_challenge_scheduler
from app.utils.error_handlers import register_error_handlers


def create_app(config_name: str | None = None) -> Flask:
    """Create and configure the Flask application instance."""
    flask_app = Flask(__name__)
    config_class = get_config(config_name)
    flask_app.config.from_object(config_class)

    if not flask_app.config.get("TESTING"):
        if not flask_app.config.get("SECRET_KEY"):
            raise RuntimeError("SECRET_KEY environment variable is not set.")
        if not flask_app.config.get("JWT_SECRET_KEY"):
            raise RuntimeError("JWT_SECRET_KEY environment variable is not set.")

    # Ensure upload directories exist
    os.makedirs(flask_app.config["UPLOAD_FOLDER"], exist_ok=True)
    os.makedirs(flask_app.config["RESUME_UPLOAD_FOLDER"], exist_ok=True)

    # Initialize extensions
    db.init_app(flask_app)
    importlib.import_module("app.models")
    migrate.init_app(flask_app, db)
    jwt.init_app(flask_app)
    cors.init_app(
        flask_app,
        resources={
            r"/api/*": {
                "origins": flask_app.config["CORS_ORIGINS"],
                "methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
                "allow_headers": ["Content-Type", "Authorization"],
                "supports_credentials": True,
            }
        },
    )

    register_jwt_callbacks(jwt)
    register_error_handlers(flask_app)
    register_blueprints(flask_app)
    _register_cli_commands(flask_app)
    init_weekly_challenge_scheduler(flask_app)

    return flask_app


def _register_cli_commands(app: Flask) -> None:
    """Register utility Flask CLI commands."""

    @app.cli.command("check-db")
    def check_db_command():
        """Verify connectivity to the configured MySQL database."""
        ok, err = verify_database_connection()
        if ok:
            click.echo("MySQL database connection successful.")
        else:
            click.echo(f"MySQL database connection failed: {err}", err=True)
            raise SystemExit(1)

    @app.cli.command("ensure-tables")
    def ensure_tables_command():
        """Safely create any missing database tables without dropping existing data."""
        db.create_all()
        click.echo("Database tables verified and missing tables created safely.")

    @app.cli.command("generate-weekly-challenge")
    @click.option("--next-week", is_flag=True, help="Generate next Monday's weekly challenge.")
    def generate_weekly_challenge_command(next_week: bool):
        """Generate the shared Weekly Aptitude Challenge for the current or next week."""
        ref_date = date.today() + timedelta(days=7) if next_week else date.today()
        challenge, created = ensure_challenge_for_week(ref_date)
        action = "Created" if created else "Already published"
        click.echo(
            f"{action}: {challenge.week_key} ({challenge.week_start_date} to {challenge.week_end_date}) "
            f"[{challenge.total_questions} questions, mode={challenge.generation_mode}]"
        )
