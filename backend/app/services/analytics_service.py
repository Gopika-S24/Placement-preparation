from collections import defaultdict
from datetime import date, timedelta

from flask import current_app
from sqlalchemy import case, func

from app.extensions import db
from app.models.aptitude_test import AptitudeTest
from app.models.dsa_problem import DSAProblem
from app.models.goal import Goal, GoalProgressHistory
from app.models.mock_interview import MockInterview
from app.models.project import PROJECT_STATUSES, Project
from app.models.student import Student
from app.models.student_profile import StudentProfile
from app.models.technical_skill import (
    PROFICIENCY_LEVELS,
    TechnicalSkill,
)
from app.models.weekly_aptitude import WeeklyAptitudeAttempt
from app.services.aptitude_service import get_aptitude_analytics
from app.services.auth_service import ServiceError
from app.services.dsa_service import get_dsa_analytics
from app.services.goal_service import get_goal_analytics
from app.services.interview_service import get_interview_analytics

PROFILE_COMPLETION_FIELDS = (
    "full_name",
    "email",
    "phone",
    "college_name",
    "degree",
    "branch",
    "graduation_year",
    "cgpa",
    "target_role",
    "preferred_language",
    "github_url",
    "resume_path",
)

PROFICIENCY_WEIGHTS = {
    "Beginner": 1,
    "Intermediate": 2,
    "Advanced": 3,
    "Expert": 4,
}

DEFAULT_READINESS_WEIGHTS = {
    "dsa": 30.0,
    "projects": 20.0,
    "skills": 15.0,
    "interviews": 15.0,
    "aptitude": 10.0,
    "goals": 10.0,
}

DSA_TARGET_POINTS = 150.0
PROJECT_TARGET_COMPLETED = 3.0
PROJECT_TARGET_LINKS = 2.0
SKILL_TARGET_POINTS = 24.0
SKILL_TARGET_CATEGORIES = 4.0


def _get_student_and_profile(student_id: int) -> tuple[Student, StudentProfile | None]:
    student = db.session.get(Student, student_id)
    if student is None or not student.is_active:
        raise ServiceError("Authenticated student not found or inactive", status_code=401)
    profile = StudentProfile.query.filter_by(student_id=student_id).first()
    return student, profile


def _compute_profile_completion_percentage(profile: StudentProfile | None) -> float:
    if profile is None:
        return 0.0
    filled = sum(
        1 for field in PROFILE_COMPLETION_FIELDS if getattr(profile, field, None) is not None
    )
    return round((filled / len(PROFILE_COMPLETION_FIELDS)) * 100.0, 2)


def _get_readiness_weights() -> dict[str, float]:
    configured = current_app.config.get("READINESS_WEIGHTS") or DEFAULT_READINESS_WEIGHTS
    weights = {k: float(configured.get(k, v)) for k, v in DEFAULT_READINESS_WEIGHTS.items()}
    total = sum(weights.values())
    if total <= 0:
        return dict(DEFAULT_READINESS_WEIGHTS)
    return {k: round((v / total) * 100.0, 2) for k, v in weights.items()}


def _classify_readiness_level(score: float) -> str:
    if score >= 90.0:
        return "Highly Competitive"
    if score >= 75.0:
        return "Interview Ready"
    if score >= 60.0:
        return "Placement Ready"
    if score >= 40.0:
        return "Developing"
    return "Needs Foundation"


def _aggregate_core_metrics(student_id: int) -> dict:
    """Collect cross-module aggregate metrics via compact SQLAlchemy aggregate queries."""
    # 1. DSA aggregates
    dsa_row = (
        db.session.query(
            func.count(DSAProblem.problem_id),
            func.coalesce(
                func.sum(case((DSAProblem.solving_status == "Solved", 1), else_=0)), 0
            ),
            func.coalesce(
                func.sum(
                    case(
                        (
                            (DSAProblem.solving_status == "Solved")
                            & (DSAProblem.difficulty == "Easy"),
                            1,
                        ),
                        else_=0,
                    )
                ),
                0,
            ),
            func.coalesce(
                func.sum(
                    case(
                        (
                            (DSAProblem.solving_status == "Solved")
                            & (DSAProblem.difficulty == "Medium"),
                            1,
                        ),
                        else_=0,
                    )
                ),
                0,
            ),
            func.coalesce(
                func.sum(
                    case(
                        (
                            (DSAProblem.solving_status == "Solved")
                            & (DSAProblem.difficulty == "Hard"),
                            1,
                        ),
                        else_=0,
                    )
                ),
                0,
            ),
        )
        .filter(DSAProblem.student_id == student_id)
        .one()
    )
    dsa_total = int(dsa_row[0] or 0)
    dsa_solved = int(dsa_row[1] or 0)
    easy_solved = int(dsa_row[2] or 0)
    medium_solved = int(dsa_row[3] or 0)
    hard_solved = int(dsa_row[4] or 0)

    # 2. Projects aggregates
    proj_row = (
        db.session.query(
            func.count(Project.project_id),
            func.coalesce(
                func.sum(case((Project.project_status == "Completed", 1), else_=0)), 0
            ),
            func.coalesce(
                func.sum(case((Project.project_status == "In Progress", 1), else_=0)), 0
            ),
            func.coalesce(
                func.sum(
                    case(
                        (
                            (Project.project_status == "Completed")
                            & (
                                Project.github_url.isnot(None)
                                | Project.deployment_url.isnot(None)
                            ),
                            1,
                        ),
                        else_=0,
                    )
                ),
                0,
            ),
        )
        .filter(Project.student_id == student_id)
        .one()
    )
    proj_total = int(proj_row[0] or 0)
    proj_completed = int(proj_row[1] or 0)
    proj_in_progress = int(proj_row[2] or 0)
    proj_completed_with_links = int(proj_row[3] or 0)
    proj_completion_pct = (
        round((proj_completed / proj_total) * 100.0, 2) if proj_total > 0 else 0.0
    )

    # 3. Technical Skills aggregates
    skill_rows = (
        db.session.query(TechnicalSkill.skill_category, TechnicalSkill.proficiency_level)
        .filter(TechnicalSkill.student_id == student_id)
        .all()
    )
    skills_count = len(skill_rows)
    skill_points = sum(PROFICIENCY_WEIGHTS.get(level, 1) for _, level in skill_rows)
    distinct_skill_categories = len({cat for cat, _ in skill_rows})

    # 4. Mock Interviews aggregates
    int_row = (
        db.session.query(
            func.count(MockInterview.interview_id),
            func.avg(
                (
                    MockInterview.technical_score
                    + MockInterview.problem_solving_score
                    + MockInterview.communication_score
                    + MockInterview.hr_score
                )
                / 4.0
            ),
        )
        .filter(MockInterview.student_id == student_id)
        .one()
    )
    interviews_total = int(int_row[0] or 0)
    interviews_avg_overall = (
        round(float(int_row[1]), 2) if interviews_total > 0 and int_row[1] is not None else 0.0
    )

    # 5. Aptitude Tests + completed Weekly Challenges aggregates (without double-counting)
    apt_row = (
        db.session.query(
            func.count(AptitudeTest.test_id),
            func.coalesce(func.sum(AptitudeTest.correct_answers), 0),
            func.coalesce(func.sum(AptitudeTest.incorrect_answers), 0),
            func.coalesce(func.sum(AptitudeTest.score), 0),
        )
        .filter(AptitudeTest.student_id == student_id)
        .one()
    )
    wac_row = (
        db.session.query(
            func.count(WeeklyAptitudeAttempt.attempt_id),
            func.coalesce(func.sum(WeeklyAptitudeAttempt.correct_answers), 0),
            func.coalesce(func.sum(WeeklyAptitudeAttempt.incorrect_answers), 0),
            func.coalesce(func.sum(WeeklyAptitudeAttempt.score), 0),
        )
        .filter(
            WeeklyAptitudeAttempt.student_id == student_id,
            WeeklyAptitudeAttempt.status.in_(("submitted", "timed_out")),
        )
        .one()
    )
    apt_total = int(apt_row[0] or 0) + int(wac_row[0] or 0)
    apt_correct = int(apt_row[1] or 0) + int(wac_row[1] or 0)
    apt_incorrect = int(apt_row[2] or 0) + int(wac_row[2] or 0)
    apt_score_sum = float(apt_row[3] or 0.0) + float(wac_row[3] or 0.0)
    apt_attempted = apt_correct + apt_incorrect
    apt_accuracy = (
        round((apt_correct / apt_attempted) * 100.0, 2) if apt_attempted > 0 else 0.0
    )
    apt_avg_score = round(apt_score_sum / apt_total, 2) if apt_total > 0 else 0.0

    # 6. Goals aggregates
    today = date.today()
    goal_rows = (
        db.session.query(
            Goal.target_value,
            Goal.current_progress,
            Goal.deadline,
            Goal.status,
        )
        .filter(Goal.student_id == student_id)
        .all()
    )
    goals_total = len(goal_rows)
    goals_completed = 0
    goals_active = 0
    goals_overdue = 0
    goal_pct_sum = 0.0
    for target_v, curr_p, dl, status in goal_rows:
        t_val = int(target_v or 0)
        c_val = int(curr_p or 0)
        pct = min(round((c_val / t_val) * 100.0, 2), 100.0) if t_val > 0 else 0.0
        goal_pct_sum += pct
        if status == "Completed":
            goals_completed += 1
        elif status in ("Not Started", "In Progress"):
            goals_active += 1
        if status != "Completed" and (status == "Missed" or dl < today):
            goals_overdue += 1

    goals_avg_completion = (
        round(goal_pct_sum / goals_total, 2) if goals_total > 0 else 0.0
    )

    return {
        "dsa": {
            "total_problems": dsa_total,
            "total_solved": dsa_solved,
            "easy_solved": easy_solved,
            "medium_solved": medium_solved,
            "hard_solved": hard_solved,
            "weighted_points": easy_solved * 1 + medium_solved * 2 + hard_solved * 3,
        },
        "projects": {
            "total": proj_total,
            "completed": proj_completed,
            "in_progress": proj_in_progress,
            "completed_with_links": proj_completed_with_links,
            "completion_percentage": proj_completion_pct,
        },
        "skills": {
            "count": skills_count,
            "proficiency_points": skill_points,
            "distinct_categories": distinct_skill_categories,
        },
        "interviews": {
            "total_interviews": interviews_total,
            "average_overall_score": interviews_avg_overall,
        },
        "aptitude": {
            "total_tests": apt_total,
            "overall_accuracy_percentage": apt_accuracy,
            "average_score": apt_avg_score,
        },
        "goals": {
            "total_goals": goals_total,
            "active_goals": goals_active,
            "completed_goals": goals_completed,
            "overdue_goals": goals_overdue,
            "average_completion_percentage": goals_avg_completion,
        },
    }


def _compute_readiness_from_metrics(metrics: dict) -> dict:
    weights = _get_readiness_weights()

    # DSA (30% default)
    dsa_m = metrics["dsa"]
    dsa_ratio = min(dsa_m["weighted_points"] / DSA_TARGET_POINTS, 1.0)
    dsa_score = round(dsa_ratio * weights["dsa"], 2)

    # Projects (20% default) - completed projects + portfolio links (uncompleted projects add 0)
    proj_m = metrics["projects"]
    if proj_m["completed"] > 0:
        proj_ratio = 0.85 * min(
            proj_m["completed"] / PROJECT_TARGET_COMPLETED, 1.0
        ) + 0.15 * min(proj_m["completed_with_links"] / PROJECT_TARGET_LINKS, 1.0)
    else:
        proj_ratio = 0.0
    projects_score = round(proj_ratio * weights["projects"], 2)

    # Technical Skills (15% default) - proficiency weighted + category breadth
    skill_m = metrics["skills"]
    if skill_m["count"] > 0:
        skill_ratio = 0.7 * min(
            skill_m["proficiency_points"] / SKILL_TARGET_POINTS, 1.0
        ) + 0.3 * min(skill_m["distinct_categories"] / SKILL_TARGET_CATEGORIES, 1.0)
    else:
        skill_ratio = 0.0
    skills_score = round(skill_ratio * weights["skills"], 2)

    # Mock Interviews (15% default) - average overall score with sample-size confidence factor
    int_m = metrics["interviews"]
    if int_m["total_interviews"] > 0:
        confidence = 0.7 + 0.3 * min(int_m["total_interviews"] / 3.0, 1.0)
        int_ratio = min((int_m["average_overall_score"] / 10.0) * confidence, 1.0)
    else:
        int_ratio = 0.0
    interview_score = round(int_ratio * weights["interviews"], 2)

    # Aptitude (10% default) - overall accuracy with sample-size confidence factor
    apt_m = metrics["aptitude"]
    if apt_m["total_tests"] > 0:
        confidence = 0.7 + 0.3 * min(apt_m["total_tests"] / 4.0, 1.0)
        apt_ratio = min(
            (apt_m["overall_accuracy_percentage"] / 100.0) * confidence, 1.0
        )
    else:
        apt_ratio = 0.0
    aptitude_score = round(apt_ratio * weights["aptitude"], 2)

    # Goals (10% default) - completion rate & completed goals ratio with confidence factor
    goal_m = metrics["goals"]
    if goal_m["total_goals"] > 0:
        completion_component = 0.6 * (
            goal_m["average_completion_percentage"] / 100.0
        ) + 0.4 * (goal_m["completed_goals"] / goal_m["total_goals"])
        confidence = 0.7 + 0.3 * min(goal_m["total_goals"] / 3.0, 1.0)
        goal_ratio = min(completion_component * confidence, 1.0)
    else:
        goal_ratio = 0.0
    goals_score = round(goal_ratio * weights["goals"], 2)

    total_score = round(
        min(
            max(
                dsa_score
                + projects_score
                + skills_score
                + interview_score
                + aptitude_score
                + goals_score,
                0.0,
            ),
            100.0,
        ),
        2,
    )

    categories = [
        {
            "category": "dsa",
            "label": "DSA Performance",
            "weight": weights["dsa"],
            "score": dsa_score,
            "max_score": weights["dsa"],
            "normalized_percentage": round(dsa_ratio * 100.0, 2),
            "details": f"{dsa_m['weighted_points']}/{int(DSA_TARGET_POINTS)} weighted DSA points",
        },
        {
            "category": "projects",
            "label": "Projects",
            "weight": weights["projects"],
            "score": projects_score,
            "max_score": weights["projects"],
            "normalized_percentage": round(proj_ratio * 100.0, 2),
            "details": f"{proj_m['completed']} completed projects ({proj_m['completed_with_links']} with repository/live URLs)",
        },
        {
            "category": "skills",
            "label": "Technical Skills",
            "weight": weights["skills"],
            "score": skills_score,
            "max_score": weights["skills"],
            "normalized_percentage": round(skill_ratio * 100.0, 2),
            "details": f"{skill_m['count']} skills across {skill_m['distinct_categories']} categories",
        },
        {
            "category": "interviews",
            "label": "Mock Interviews",
            "weight": weights["interviews"],
            "score": interview_score,
            "max_score": weights["interviews"],
            "normalized_percentage": round(int_ratio * 100.0, 2),
            "details": f"{int_m['total_interviews']} mock interviews, avg {int_m['average_overall_score']}/10",
        },
        {
            "category": "aptitude",
            "label": "Aptitude Performance",
            "weight": weights["aptitude"],
            "score": aptitude_score,
            "max_score": weights["aptitude"],
            "normalized_percentage": round(apt_ratio * 100.0, 2),
            "details": f"{apt_m['total_tests']} tests, {apt_m['overall_accuracy_percentage']}% accuracy",
        },
        {
            "category": "goals",
            "label": "Goal Completion",
            "weight": weights["goals"],
            "score": goals_score,
            "max_score": weights["goals"],
            "normalized_percentage": round(goal_ratio * 100.0, 2),
            "details": f"{goal_m['completed_goals']}/{goal_m['total_goals']} goals completed ({goal_m['average_completion_percentage']}% avg)",
        },
    ]

    improvement_opportunities = sorted(
        [
            {
                "category": c["category"],
                "label": c["label"],
                "current_score": c["score"],
                "max_score": c["max_score"],
                "potential_gain": round(c["max_score"] - c["score"], 2),
            }
            for c in categories
            if c["score"] < c["max_score"]
        ],
        key=lambda item: -item["potential_gain"],
    )

    return {
        "placement_readiness_score": total_score,
        "readiness_level": _classify_readiness_level(total_score),
        "weights": weights,
        "breakdown": {
            "dsa_score": dsa_score,
            "dsa_max": weights["dsa"],
            "projects_score": projects_score,
            "projects_max": weights["projects"],
            "skills_score": skills_score,
            "skills_max": weights["skills"],
            "projects_skills_score": round(projects_score + skills_score, 2),
            "projects_skills_max": round(weights["projects"] + weights["skills"], 2),
            "interview_score": interview_score,
            "interview_max": weights["interviews"],
            "aptitude_score": aptitude_score,
            "aptitude_max": weights["aptitude"],
            "goals_score": goals_score,
            "goals_max": weights["goals"],
        },
        "categories": categories,
        "improvement_opportunities": improvement_opportunities,
    }


def _get_projects_and_skills_analytics(student_id: int) -> tuple[dict, dict]:
    projects = Project.query.filter_by(student_id=student_id).all()
    total_projects = len(projects)
    by_status = {status: 0 for status in PROJECT_STATUSES}
    tech_counts: dict[str, int] = defaultdict(int)

    for proj in projects:
        by_status[proj.project_status] = by_status.get(proj.project_status, 0) + 1
        for tech in proj.technologies_used or []:
            if isinstance(tech, str) and tech.strip():
                tech_counts[tech.strip()] += 1

    completed_projects = by_status["Completed"]
    in_progress_projects = by_status["In Progress"]
    completion_pct = (
        round((completed_projects / total_projects) * 100.0, 2)
        if total_projects > 0
        else 0.0
    )

    technologies_distribution = sorted(
        [{"technology": tech, "count": cnt} for tech, cnt in tech_counts.items()],
        key=lambda item: (-item["count"], item["technology"].lower()),
    )

    projects_analytics = {
        "total_projects": total_projects,
        "completed_projects": completed_projects,
        "in_progress_projects": in_progress_projects,
        "planned_projects": by_status["Planned"],
        "on_hold_projects": by_status["On Hold"],
        "completion_percentage": completion_pct,
        "by_status": by_status,
        "technologies_used": technologies_distribution,
    }

    skills = TechnicalSkill.query.filter_by(student_id=student_id).all()
    total_skills = len(skills)
    cat_counts: dict[str, int] = defaultdict(int)
    prof_counts = {lvl: 0 for lvl in PROFICIENCY_LEVELS}

    for skill in skills:
        cat_counts[skill.skill_category] += 1
        prof_counts[skill.proficiency_level] = prof_counts.get(skill.proficiency_level, 0) + 1

    by_category = sorted(
        [{"category": cat, "count": cnt} for cat, cnt in cat_counts.items()],
        key=lambda item: (-item["count"], item["category"]),
    )
    by_proficiency = [
        {"proficiency_level": lvl, "count": prof_counts[lvl]} for lvl in PROFICIENCY_LEVELS
    ]

    skills_analytics = {
        "total_skills": total_skills,
        "by_category": by_category,
        "by_proficiency": by_proficiency,
    }

    return projects_analytics, skills_analytics


def get_dashboard_data(student_id: int) -> dict:
    """Return main dashboard summary cards, welcome info, and readiness score."""
    student, profile = _get_student_and_profile(student_id)
    metrics = _aggregate_core_metrics(student_id)
    readiness = _compute_readiness_from_metrics(metrics)

    return {
        "profile_completed": bool(student.is_profile_completed),
        "welcome": {
            "student_name": profile.full_name if profile else student.username,
            "username": student.username,
            "profile_completed": bool(student.is_profile_completed),
            "profile_completion_percentage": _compute_profile_completion_percentage(profile),
            "graduation_year": int(profile.graduation_year) if profile else None,
            "department": profile.branch if profile else None,
        },
        "dsa_summary": {
            "total_problems": metrics["dsa"]["total_problems"],
            "total_solved": metrics["dsa"]["total_solved"],
            "easy_solved": metrics["dsa"]["easy_solved"],
            "medium_solved": metrics["dsa"]["medium_solved"],
            "hard_solved": metrics["dsa"]["hard_solved"],
        },
        "projects_summary": {
            "total": metrics["projects"]["total"],
            "completed": metrics["projects"]["completed"],
            "in_progress": metrics["projects"]["in_progress"],
            "completion_percentage": metrics["projects"]["completion_percentage"],
        },
        "skills_count": metrics["skills"]["count"],
        "aptitude_summary": metrics["aptitude"],
        "interviews_summary": metrics["interviews"],
        "goals_summary": metrics["goals"],
        "placement_readiness_score": readiness["placement_readiness_score"],
        "readiness": {
            "placement_readiness_score": readiness["placement_readiness_score"],
            "readiness_level": readiness["readiness_level"],
            "breakdown": readiness["breakdown"],
        },
    }


def get_analytics_readiness(student_id: int) -> dict:
    """Return detailed placement readiness breakdown, weights, and score opportunities."""
    _get_student_and_profile(student_id)
    metrics = _aggregate_core_metrics(student_id)
    return _compute_readiness_from_metrics(metrics)


def get_analytics_overview(student_id: int) -> dict:
    """Return combined detailed analytics across all platform modules."""
    student, profile = _get_student_and_profile(student_id)
    dsa = get_dsa_analytics(student_id)
    projects, skills = _get_projects_and_skills_analytics(student_id)
    interviews = get_interview_analytics(student_id)
    aptitude = get_aptitude_analytics(student_id)
    goals = get_goal_analytics(student_id)
    readiness = get_analytics_readiness(student_id)

    return {
        "profile_completed": bool(student.is_profile_completed),
        "profile_completion_percentage": _compute_profile_completion_percentage(profile),
        "dsa": dsa,
        "projects": projects,
        "skills": skills,
        "mock_interviews": interviews,
        "aptitude": aptitude,
        "goals": goals,
        "readiness": readiness,
    }


def _generate_time_buckets(period: str, limit: int) -> list[tuple[str, str]]:
    """Return ordered list of (bucket_key, display_label) up to the current period."""
    today = date.today()
    buckets: list[tuple[str, str]] = []

    if period == "monthly":
        total_months = today.year * 12 + (today.month - 1)
        for offset in range(limit - 1, -1, -1):
            yr, mo_zero = divmod(total_months - offset, 12)
            key = f"{yr:04d}-{mo_zero + 1:02d}"
            buckets.append((key, key))
    else:
        current_week_start = today - timedelta(days=today.weekday())
        for offset in range(limit - 1, -1, -1):
            wk_start = current_week_start - timedelta(weeks=offset)
            iso_year, iso_week, _ = wk_start.isocalendar()
            key = wk_start.isoformat()
            label = f"{iso_year}-W{iso_week:02d}"
            buckets.append((key, label))

    return buckets


def _bucket_key_for_date(d: date, period: str) -> str:
    if period == "monthly":
        return d.strftime("%Y-%m")
    return (d - timedelta(days=d.weekday())).isoformat()


def get_analytics_trends(student_id: int, period: str, limit: int) -> dict:
    """Return weekly or monthly time-bucketed progress trends across all modules."""
    _get_student_and_profile(student_id)
    buckets = _generate_time_buckets(period, limit)
    labels = [label for _, label in buckets]

    dsa_counts: dict[str, int] = defaultdict(int)
    for (s_date,) in (
        db.session.query(DSAProblem.solving_date)
        .filter(
            DSAProblem.student_id == student_id,
            DSAProblem.solving_status == "Solved",
            DSAProblem.solving_date.isnot(None),
        )
        .all()
    ):
        dsa_counts[_bucket_key_for_date(s_date, period)] += 1

    apt_buckets: dict[str, dict[str, int]] = defaultdict(
        lambda: {"tests_count": 0, "correct": 0, "attempted": 0}
    )
    for t_date, correct, incorrect in (
        db.session.query(
            AptitudeTest.test_date,
            AptitudeTest.correct_answers,
            AptitudeTest.incorrect_answers,
        )
        .filter(AptitudeTest.student_id == student_id)
        .all()
    ):
        bk = _bucket_key_for_date(t_date, period)
        apt_buckets[bk]["tests_count"] += 1
        apt_buckets[bk]["correct"] += int(correct or 0)
        apt_buckets[bk]["attempted"] += int(correct or 0) + int(incorrect or 0)

    for sub_at, start_at, correct, incorrect in (
        db.session.query(
            WeeklyAptitudeAttempt.submitted_at,
            WeeklyAptitudeAttempt.started_at,
            WeeklyAptitudeAttempt.correct_answers,
            WeeklyAptitudeAttempt.incorrect_answers,
        )
        .filter(
            WeeklyAptitudeAttempt.student_id == student_id,
            WeeklyAptitudeAttempt.status.in_(("submitted", "timed_out")),
        )
        .all()
    ):
        ref_dt = (sub_at or start_at).date()
        bk = _bucket_key_for_date(ref_dt, period)
        apt_buckets[bk]["tests_count"] += 1
        apt_buckets[bk]["correct"] += int(correct or 0)
        apt_buckets[bk]["attempted"] += int(correct or 0) + int(incorrect or 0)

    int_buckets: dict[str, dict[str, float]] = defaultdict(
        lambda: {"count": 0, "overall_sum": 0.0}
    )
    for i_date, tech, ps, comm, hr in (
        db.session.query(
            MockInterview.interview_date,
            MockInterview.technical_score,
            MockInterview.problem_solving_score,
            MockInterview.communication_score,
            MockInterview.hr_score,
        )
        .filter(MockInterview.student_id == student_id)
        .all()
    ):
        bk = _bucket_key_for_date(i_date, period)
        overall = (float(tech) + float(ps) + float(comm) + float(hr)) / 4.0
        int_buckets[bk]["count"] += 1
        int_buckets[bk]["overall_sum"] += overall

    proj_counts: dict[str, int] = defaultdict(int)
    for (c_date,) in (
        db.session.query(Project.completion_date)
        .filter(
            Project.student_id == student_id,
            Project.project_status == "Completed",
            Project.completion_date.isnot(None),
        )
        .all()
    ):
        proj_counts[_bucket_key_for_date(c_date, period)] += 1

    goal_buckets: dict[str, dict[str, int]] = defaultdict(
        lambda: {"logs": 0, "net": 0}
    )
    for logged_at, inc in (
        db.session.query(
            GoalProgressHistory.logged_at,
            GoalProgressHistory.progress_increment,
        )
        .filter(GoalProgressHistory.student_id == student_id)
        .all()
    ):
        bk = _bucket_key_for_date(logged_at.date(), period)
        goal_buckets[bk]["logs"] += 1
        goal_buckets[bk]["net"] += int(inc or 0)

    dsa_series = []
    apt_series = []
    int_series = []
    proj_series = []
    goal_series = []

    for key, label in buckets:
        dsa_series.append(
            {"period": key, "label": label, "solved_count": dsa_counts[key]}
        )

        ab = apt_buckets[key]
        acc = (
            round((ab["correct"] / ab["attempted"]) * 100.0, 2)
            if ab["attempted"] > 0
            else 0.0
        )
        apt_series.append(
            {
                "period": key,
                "label": label,
                "tests_count": ab["tests_count"],
                "accuracy_percentage": acc,
            }
        )

        ib = int_buckets[key]
        avg_int = (
            round(ib["overall_sum"] / ib["count"], 2) if ib["count"] > 0 else 0.0
        )
        int_series.append(
            {
                "period": key,
                "label": label,
                "interviews_count": int(ib["count"]),
                "average_overall_score": avg_int,
            }
        )

        proj_series.append(
            {"period": key, "label": label, "completed_count": proj_counts[key]}
        )

        gb = goal_buckets[key]
        goal_series.append(
            {
                "period": key,
                "label": label,
                "progress_logs_count": gb["logs"],
                "net_progress_added": gb["net"],
            }
        )

    return {
        "period": period,
        "limit": limit,
        "labels": labels,
        "dsa_solved": dsa_series,
        "aptitude_practice": apt_series,
        "mock_interviews": int_series,
        "project_completion": proj_series,
        "goal_progress": goal_series,
    }


def get_analytics_improvements(student_id: int) -> dict:
    """Identify weak areas and behind-schedule items strictly from actual records."""
    _get_student_and_profile(student_id)

    dsa = get_dsa_analytics(student_id)
    aptitude = get_aptitude_analytics(student_id)
    interviews = get_interview_analytics(student_id)
    goals = Goal.query.filter_by(student_id=student_id).order_by(Goal.deadline.asc()).all()
    projects = Project.query.filter(
        Project.student_id == student_id,
        Project.project_status != "Completed",
    ).order_by(Project.start_date.asc()).all()

    dsa_weak_topics = sorted(
        [
            t
            for t in dsa["by_topic"]
            if t["solving_percentage"] < 75.0 or t["solved"] < 3
        ],
        key=lambda item: (item["solving_percentage"], item["solved"], item["topic"]),
    )

    aptitude_weak_categories = aptitude["areas_requiring_improvement"][
        "low_accuracy_categories"
    ]
    interview_weak_dimensions = interviews["areas_requiring_improvement"][
        "low_scoring_dimensions"
    ]

    today = date.today()
    overdue_or_behind_goals = []
    for g in goals:
        if g.status == "Completed":
            continue
        pct = g.compute_completion_percentage()
        overdue = g.is_overdue()
        total_span = (g.deadline - g.start_date).days
        elapsed = (today - g.start_date).days
        expected_pct = (
            min(max((elapsed / total_span) * 100.0, 0.0), 100.0)
            if total_span > 0
            else (100.0 if today >= g.deadline else 0.0)
        )
        behind_schedule = (not overdue) and elapsed > 0 and (pct + 15.0 < expected_pct)
        if overdue or behind_schedule:
            overdue_or_behind_goals.append(
                {
                    "goal_id": int(g.goal_id),
                    "title": g.title,
                    "goal_type": g.goal_type,
                    "deadline": g.deadline.isoformat(),
                    "status": g.status,
                    "completion_percentage": pct,
                    "is_overdue": overdue,
                    "behind_schedule": behind_schedule,
                }
            )

    incomplete_projects = [
        {
            "project_id": int(p.project_id),
            "title": p.title,
            "project_status": p.project_status,
            "start_date": p.start_date.isoformat(),
        }
        for p in projects
    ]

    recommendations = []
    if dsa_weak_topics:
        top_topic = dsa_weak_topics[0]
        recommendations.append(
            {
                "module": "dsa",
                "priority": "high" if top_topic["solving_percentage"] < 50.0 else "medium",
                "title": f"Strengthen {top_topic['topic']} DSA Practice",
                "metric": f"{top_topic['solved']}/{top_topic['total']} solved ({top_topic['solving_percentage']}%)",
                "message": f"Solve additional {top_topic['topic']} problems to improve solving consistency.",
            }
        )

    if aptitude_weak_categories:
        weak_apt = aptitude_weak_categories[0]
        recommendations.append(
            {
                "module": "aptitude",
                "priority": "high" if weak_apt["accuracy_percentage"] < 60.0 else "medium",
                "title": f"Improve {weak_apt['category']} Accuracy",
                "metric": f"{weak_apt['accuracy_percentage']}% accuracy across {weak_apt['tests_count']} tests",
                "message": f"Review incorrect answers in {weak_apt['category']} to raise accuracy above 70%.",
            }
        )

    if interview_weak_dimensions:
        weak_dim = interview_weak_dimensions[0]
        recommendations.append(
            {
                "module": "interviews",
                "priority": "high" if weak_dim["average_score"] < 6.0 else "medium",
                "title": f"Focus on {weak_dim['label']} Interview Skills",
                "metric": f"Average score {weak_dim['average_score']}/10",
                "message": f"Target {weak_dim['label']} drills in upcoming mock interviews.",
            }
        )

    if overdue_or_behind_goals:
        recommendations.append(
            {
                "module": "goals",
                "priority": "high",
                "title": "Address Overdue or Behind-Schedule Goals",
                "metric": f"{len(overdue_or_behind_goals)} goal(s) need attention",
                "message": "Log incremental progress or adjust deadlines for pending goals.",
            }
        )

    if incomplete_projects:
        recommendations.append(
            {
                "module": "projects",
                "priority": "medium",
                "title": "Complete Active Portfolio Projects",
                "metric": f"{len(incomplete_projects)} incomplete project(s)",
                "message": "Finish and deploy in-progress projects to boost readiness.",
            }
        )

    return {
        "has_sufficient_data": any(
            [
                dsa["total_problems"] > 0,
                aptitude["total_tests"] > 0,
                interviews["total_interviews"] > 0,
                len(goals) > 0,
                len(incomplete_projects) > 0,
            ]
        ),
        "dsa_weak_topics": dsa_weak_topics,
        "aptitude_weak_categories": aptitude_weak_categories,
        "interview_weak_dimensions": interview_weak_dimensions,
        "overdue_or_behind_goals": overdue_or_behind_goals,
        "incomplete_projects": incomplete_projects,
        "recommendations": recommendations,
    }
