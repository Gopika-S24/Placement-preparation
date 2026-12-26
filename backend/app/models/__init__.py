from app.models.aptitude_test import APTITUDE_CATEGORIES, AptitudeTest
from app.models.dsa_problem import (
    DSA_DIFFICULTIES,
    DSA_PLATFORMS,
    DSA_STATUSES,
    DSA_TOPICS,
    DSAProblem,
)
from app.models.dsa_weekly_target import DSAWeeklyTarget
from app.models.goal import GOAL_STATUSES, GOAL_TYPES, Goal, GoalProgressHistory
from app.models.mock_interview import INTERVIEW_TYPES, MockInterview
from app.models.project import PROJECT_STATUSES, Project, project_skills
from app.models.revoked_token import RevokedToken
from app.models.student import Student
from app.models.student_profile import StudentProfile
from app.models.study_plan import STUDY_PLAN_DURATIONS, StudyPlan
from app.models.technical_skill import (
    PROFICIENCY_LEVELS,
    SKILL_CATEGORIES,
    TechnicalSkill,
)
from app.models.weekly_aptitude import (
    ATTEMPT_STATUSES,
    CHALLENGE_DIFFICULTIES,
    CHALLENGE_OPTION_KEYS,
    CHALLENGE_STATUSES,
    WeeklyAptitudeAnswer,
    WeeklyAptitudeAttempt,
    WeeklyAptitudeChallenge,
    WeeklyAptitudeQuestion,
)

__all__ = [
    "Student",
    "StudentProfile",
    "RevokedToken",
    "AptitudeTest",
    "APTITUDE_CATEGORIES",
    "WeeklyAptitudeChallenge",
    "WeeklyAptitudeQuestion",
    "WeeklyAptitudeAttempt",
    "WeeklyAptitudeAnswer",
    "CHALLENGE_DIFFICULTIES",
    "CHALLENGE_OPTION_KEYS",
    "ATTEMPT_STATUSES",
    "CHALLENGE_STATUSES",
    "DSAProblem",
    "DSAWeeklyTarget",
    "DSA_PLATFORMS",
    "DSA_DIFFICULTIES",
    "DSA_TOPICS",
    "DSA_STATUSES",
    "Goal",
    "GoalProgressHistory",
    "GOAL_TYPES",
    "GOAL_STATUSES",
    "MockInterview",
    "INTERVIEW_TYPES",
    "Project",
    "PROJECT_STATUSES",
    "project_skills",
    "TechnicalSkill",
    "SKILL_CATEGORIES",
    "PROFICIENCY_LEVELS",
    "StudyPlan",
    "STUDY_PLAN_DURATIONS",
]
