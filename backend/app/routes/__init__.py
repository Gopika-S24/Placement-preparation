from flask import Flask

from app.routes.analytics import analytics_bp
from app.routes.aptitude import aptitude_bp
from app.routes.auth import auth_bp
from app.routes.dsa import dsa_bp
from app.routes.goals import goals_bp
from app.routes.health import health_bp
from app.routes.interviews import interviews_bp
from app.routes.profile import profile_bp
from app.routes.projects import projects_bp
from app.routes.skills import skills_bp
from app.routes.study_plans import study_plans_bp
from app.routes.weekly_challenge import weekly_challenge_bp


def register_blueprints(app: Flask) -> None:
    """Register all application route blueprints."""
    app.register_blueprint(health_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(profile_bp)
    app.register_blueprint(dsa_bp)
    app.register_blueprint(projects_bp)
    app.register_blueprint(skills_bp)
    app.register_blueprint(interviews_bp)
    app.register_blueprint(aptitude_bp)
    app.register_blueprint(weekly_challenge_bp)
    app.register_blueprint(goals_bp)
    app.register_blueprint(analytics_bp)
    app.register_blueprint(study_plans_bp)
