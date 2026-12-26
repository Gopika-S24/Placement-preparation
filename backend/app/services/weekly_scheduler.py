"""Lightweight APScheduler background scheduler for Monday Weekly Aptitude Challenges."""

from datetime import date, timedelta
import logging
import os

from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from flask import Flask

from app.services.weekly_challenge_service import ensure_challenge_for_week

logger = logging.getLogger(__name__)

_scheduler: BackgroundScheduler | None = None


def run_weekly_challenge_job(app: Flask, target_date: date | None = None) -> None:
    """Safely generate the weekly aptitude challenge inside an app context."""
    with app.app_context():
        try:
            challenge, created = ensure_challenge_for_week(target_date or date.today())
            if created:
                logger.info(
                    "Generated Weekly Aptitude Challenge %s (%s mode).",
                    challenge.week_key,
                    challenge.generation_mode,
                )
        except Exception:
            logger.exception("Scheduled Weekly Aptitude Challenge generation failed.")


def init_weekly_challenge_scheduler(app: Flask) -> BackgroundScheduler | None:
    """Start the Monday cron scheduler once per active Flask process."""
    global _scheduler

    if app.config.get("TESTING"):
        return None
    if not app.config.get("ENABLE_WEEKLY_CHALLENGE_SCHEDULER", True):
        return None

    # In Flask debug mode, skip the outer Werkzeug reloader monitor process
    if app.debug and os.environ.get("WERKZEUG_RUN_MAIN") != "true":
        return None

    if _scheduler is not None and _scheduler.running:
        return _scheduler

    scheduler = BackgroundScheduler(daemon=True)
    scheduler.add_job(
        func=lambda: run_weekly_challenge_job(app, date.today()),
        trigger=CronTrigger(day_of_week="mon", hour=0, minute=5),
        id="weekly_aptitude_challenge_monday_generation",
        replace_existing=True,
        misfire_grace_time=3600,
    )
    # Also pre-generate next week's challenge on Sunday night (23:50) safely
    scheduler.add_job(
        func=lambda: run_weekly_challenge_job(app, date.today() + timedelta(days=1)),
        trigger=CronTrigger(day_of_week="sun", hour=23, minute=50),
        id="weekly_aptitude_challenge_sunday_pre_generation",
        replace_existing=True,
        misfire_grace_time=3600,
    )
    scheduler.start()
    _scheduler = scheduler
    return scheduler


def get_scheduler() -> BackgroundScheduler | None:
    """Return active scheduler instance (mainly for inspection and tests)."""
    return _scheduler
