import json
import re
from datetime import date, timedelta

from flask import current_app
from google import genai
from google.genai import errors as genai_errors
from google.genai import types as genai_types

from app.extensions import db
from app.models.dsa_problem import DSAProblem
from app.models.goal import Goal
from app.models.mock_interview import MockInterview
from app.models.project import Project
from app.models.student import Student
from app.models.student_profile import StudentProfile
from app.models.study_plan import STUDY_PLAN_DURATIONS, StudyPlan
from app.models.technical_skill import SKILL_CATEGORIES, TechnicalSkill
from app.services.analytics_service import (
    get_analytics_improvements,
    get_analytics_overview,
    get_analytics_readiness,
)
from app.services.auth_service import ServiceError

ALL_MODULES = (
    "DSA Tracker",
    "Projects",
    "Technical Skills",
    "Mock Interviews",
    "Aptitude",
    "Goals",
)

VALID_PRIORITIES = ("High", "Medium", "Low")


def _ensure_active_student(student_id: int) -> Student:
    student = db.session.get(Student, student_id)
    if student is None or not student.is_active:
        raise ServiceError("Authenticated student not found or inactive", status_code=401)
    return student


def _collect_student_context(student_id: int) -> dict:
    """Gather factual, database-derived preparation data across all six modules."""
    _ensure_active_student(student_id)
    profile = StudentProfile.query.filter_by(student_id=student_id).first()
    overview = get_analytics_overview(student_id)
    readiness = get_analytics_readiness(student_id)
    improvements = get_analytics_improvements(student_id)

    dsa_raw = overview.get("dsa") or {}
    proj_raw = overview.get("projects") or {}
    skills_raw = overview.get("skills") or {}
    int_raw = overview.get("mock_interviews") or {}
    apt_raw = overview.get("aptitude") or {}
    goals_raw = overview.get("goals") or {}

    # Fetch concise item-level records for deeper personalization (no fabrication)
    unsolved_dsa = (
        DSAProblem.query.filter(
            DSAProblem.student_id == student_id,
            DSAProblem.solving_status != "Solved",
        )
        .order_by(DSAProblem.updated_at.desc())
        .limit(10)
        .all()
    )
    active_projects = (
        Project.query.filter_by(student_id=student_id)
        .order_by(Project.updated_at.desc())
        .limit(8)
        .all()
    )
    skill_records = (
        TechnicalSkill.query.filter_by(student_id=student_id)
        .order_by(TechnicalSkill.skill_category.asc(), TechnicalSkill.skill_name.asc())
        .limit(30)
        .all()
    )
    recent_interviews = (
        MockInterview.query.filter_by(student_id=student_id)
        .order_by(MockInterview.interview_date.desc())
        .limit(5)
        .all()
    )
    today = date.today()
    goal_records = (
        Goal.query.filter_by(student_id=student_id)
        .order_by(Goal.deadline.asc())
        .limit(15)
        .all()
    )

    covered_categories = {s.skill_category for s in skill_records}
    missing_skill_categories = [
        cat for cat in SKILL_CATEGORIES if cat not in covered_categories
    ]

    topic_stats = [
        {
            "topic": t.get("topic"),
            "total": int(t.get("total", t.get("count", 0)) or 0),
            "solved": int(t.get("solved", 0) or 0),
            "progress_pct": round(float(t.get("progress_percentage", 0) or 0), 1),
        }
        for t in (dsa_raw.get("by_topic") or [])
    ]

    apt_categories = [
        {
            "category": c.get("category"),
            "tests_count": int(c.get("tests_count", 0) or 0),
            "accuracy_pct": round(float(c.get("accuracy_percentage", 0) or 0), 1),
        }
        for c in (apt_raw.get("by_category") or [])
    ]

    int_dims = int_raw.get("dimension_averages") or {}

    context = {
        "generated_for_date": today.isoformat(),
        "student_profile": {
            "target_role": profile.target_role if profile else None,
            "preferred_language": profile.preferred_language if profile else None,
            "graduation_year": profile.graduation_year if profile else None,
            "branch": profile.branch if profile else None,
        },
        "readiness": {
            "score": readiness.get("placement_readiness_score", 0),
            "level": readiness.get("readiness_level", "Needs Foundation"),
            "categories": [
                {
                    "label": c.get("label"),
                    "score": c.get("score"),
                    "max_score": c.get("max_score"),
                    "percentage": c.get("normalized_percentage"),
                }
                for c in (readiness.get("categories") or [])
            ],
        },
        "modules": {
            "DSA Tracker": {
                "has_records": int(dsa_raw.get("total_problems", 0) or 0) > 0,
                "total_problems": int(dsa_raw.get("total_problems", 0) or 0),
                "total_solved": int(dsa_raw.get("total_solved", 0) or 0),
                "solved_by_difficulty": dsa_raw.get("solved_by_difficulty") or {},
                "by_topic": topic_stats[:12],
                "unsolved_samples": [
                    {
                        "title": p.title,
                        "topic": p.topic,
                        "difficulty": p.difficulty,
                        "status": p.solving_status,
                    }
                    for p in unsolved_dsa[:8]
                ],
            },
            "Projects": {
                "has_records": int(proj_raw.get("total_projects", 0) or 0) > 0,
                "total_projects": int(proj_raw.get("total_projects", 0) or 0),
                "completed_projects": int(proj_raw.get("completed_projects", 0) or 0),
                "in_progress_projects": int(proj_raw.get("in_progress_projects", 0) or 0),
                "planned_projects": int(proj_raw.get("planned_projects", 0) or 0),
                "on_hold_projects": int(proj_raw.get("on_hold_projects", 0) or 0),
                "completion_percentage": float(proj_raw.get("completion_percentage", 0) or 0),
                "projects_list": [
                    {
                        "title": p.title,
                        "status": p.project_status,
                        "has_github_url": bool(p.github_url),
                        "has_live_url": bool(p.deployment_url),
                    }
                    for p in active_projects
                ],
            },
            "Technical Skills": {
                "has_records": int(skills_raw.get("total_skills", 0) or 0) > 0,
                "total_skills": int(skills_raw.get("total_skills", 0) or 0),
                "by_proficiency": skills_raw.get("by_proficiency") or [],
                "by_category": skills_raw.get("by_category") or [],
                "missing_categories": missing_skill_categories,
                "skills_list": [
                    {
                        "name": s.skill_name,
                        "category": s.skill_category,
                        "proficiency": s.proficiency_level,
                    }
                    for s in skill_records
                ],
            },
            "Mock Interviews": {
                "has_records": int(int_raw.get("total_interviews", 0) or 0) > 0,
                "total_interviews": int(int_raw.get("total_interviews", 0) or 0),
                "average_overall_score": int_raw.get("average_overall_score"),
                "dimension_averages": int_dims,
                "recent_improvement_notes": [
                    {
                        "company": i.company_name,
                        "type": i.interview_type,
                        "date": i.interview_date.isoformat(),
                        "improvement_areas": (i.improvement_notes or "")[:200],
                    }
                    for i in recent_interviews
                    if i.improvement_notes
                ],
            },
            "Aptitude": {
                "has_records": int(apt_raw.get("total_tests", 0) or 0) > 0,
                "total_tests": int(apt_raw.get("total_tests", 0) or 0),
                "total_correct": int(apt_raw.get("total_correct", 0) or 0),
                "total_incorrect": int(apt_raw.get("total_incorrect", 0) or 0),
                "overall_accuracy_pct": float(apt_raw.get("overall_accuracy_percentage", 0) or 0),
                "average_score": float(apt_raw.get("average_score", 0) or 0),
                "by_category": apt_categories,
            },
            "Goals": {
                "has_records": int(goals_raw.get("total_goals", 0) or 0) > 0,
                "total_goals": int(goals_raw.get("total_goals", 0) or 0),
                "completed_goals": int(goals_raw.get("completed_goals", 0) or 0),
                "in_progress_goals": int(goals_raw.get("in_progress_goals", 0) or 0),
                "overdue_goals": int(goals_raw.get("overdue_goals", 0) or 0),
                "overall_completion_pct": float(
                    goals_raw.get("overall_completion_percentage", 0) or 0
                ),
                "goals_list": [
                    {
                        "title": g.title,
                        "type": g.goal_type,
                        "status": g.status,
                        "progress": f"{g.current_progress}/{g.target_value}",
                        "deadline": g.deadline.isoformat(),
                        "is_overdue": bool(g.status != "Completed" and g.deadline < today),
                    }
                    for g in goal_records
                ],
            },
        },
        "rule_based_recommendations": [
            {
                "module": r.get("module"),
                "title": r.get("title"),
                "priority": r.get("priority"),
                "metric": r.get("metric"),
            }
            for r in (improvements.get("recommendations") or [])[:8]
        ],
    }

    return context


def _build_prompt(context: dict, duration_type: str) -> str:
    context_json = json.dumps(context, indent=2, default=str)

    if duration_type == "weekly":
        schedule_spec = """
Return a JSON object with this EXACT schema:
{
  "title": "Concise personalized title for this 7-day study plan (max 100 chars)",
  "summary": "2-3 sentence summary explaining how this plan prioritizes the student's actual strengths and gaps.",
  "module_status": [
    {
      "module": "DSA Tracker | Projects | Technical Skills | Mock Interviews | Aptitude | Goals",
      "status": "Strong | Needs Focus | Not Tracked",
      "note": "Brief factual note referencing only the provided numbers or advising to start tracking if 0 records."
    }
  ],
  "days": [
    {
      "day_number": 1,
      "focus_module": "Primary module name",
      "topics": ["Specific topic 1", "Specific topic 2"],
      "study_duration": "e.g. 2.5 hours",
      "daily_target": "Measurable daily target",
      "expected_outcome": "Concrete expected outcome",
      "activities": [
        {
          "title": "Actionable study task (specific to the student's actual data)",
          "module": "Module name",
          "duration": "e.g. 60 min",
          "target": "Specific measurable target"
        }
      ]
    }
  ],
  "weak_areas": [
    {
      "area": "Specific weak area or untracked module",
      "module": "Module name",
      "current_status": "Factual metric from the snapshot (e.g., '0 mock interviews logged' or '5 Medium solved, 0 Hard')",
      "priority": "High | Medium | Low"
    }
  ],
  "recommendations": [
    {
      "module": "Module name",
      "weak_area": "Specific weak area identified",
      "why_needed": "Clear factual explanation of why improvement is needed",
      "recommended_topics": ["Topic 1", "Topic 2"],
      "suggested_activities": ["Activity 1", "Activity 2"],
      "priority": "High | Medium | Low"
    }
  ]
}
Requirements for `days`:
- Exactly 7 entries (day_number 1 through 7).
- Cover ALL 6 modules across the 7 days, giving extra time to weaker or untracked modules.
- Include 2 to 3 concrete checkable `activities` per day (14 to 21 total activities).
"""
    else:
        schedule_spec = """
Return a JSON object with this EXACT schema:
{
  "title": "Concise personalized title for this 30-day monthly roadmap (max 100 chars)",
  "summary": "2-3 sentence summary explaining how this 4-phase roadmap builds on the student's actual progress and addresses weak areas.",
  "module_status": [
    {
      "module": "DSA Tracker | Projects | Technical Skills | Mock Interviews | Aptitude | Goals",
      "status": "Strong | Needs Focus | Not Tracked",
      "note": "Brief factual note referencing only the provided numbers or advising to start tracking if 0 records."
    }
  ],
  "phases": [
    {
      "phase_number": 1,
      "title": "Week 1: Foundation and identification of weak areas",
      "focus_summary": "Customized phase focus grounded in the student's actual data",
      "modules_covered": ["Module 1", "Module 2"],
      "weekly_milestone": "Concrete milestone for this week",
      "measurable_target": "Clear numeric/measurable target",
      "activities": [
        {
          "title": "Specific actionable activity for this phase",
          "module": "Module name",
          "day_range": "e.g. Days 1–2",
          "target": "Specific measurable target"
        }
      ]
    }
  ],
  "weak_areas": [
    {
      "area": "Specific weak area or untracked module",
      "module": "Module name",
      "current_status": "Factual metric from the snapshot",
      "priority": "High | Medium | Low"
    }
  ],
  "recommendations": [
    {
      "module": "Module name",
      "weak_area": "Specific weak area identified",
      "why_needed": "Clear factual explanation of why improvement is needed",
      "recommended_topics": ["Topic 1", "Topic 2"],
      "suggested_activities": ["Activity 1", "Activity 2"],
      "priority": "High | Medium | Low"
    }
  ]
}
Requirements for `phases`:
- Exactly 4 entries (phase_number 1 through 4):
  - Week 1: Foundation and identification of weak areas
  - Week 2: Strengthening concepts and consistent practice
  - Week 3: Advanced practice, projects and interview preparation
  - Week 4: Revision, mock tests and performance improvement
- Customize each phase strictly to the student's real database snapshot.
- Cover ALL 6 modules across the 4 phases.
- Include 4 to 5 concrete checkable `activities` per phase (16 to 20 total activities).
"""

    return f"""You are an expert technical placement preparation coach creating a personalized, realistic {duration_type} study plan for a computer science student.

STRICT GROUNDING RULES:
1. Use ONLY the student preparation snapshot provided below. DO NOT fabricate, estimate, or invent any scores, solved problems, projects, skills, or interview feedback that are not present in the snapshot.
2. For any module where `has_records` is `false` (0 records), explicitly state that the user has no records yet and advise them to start tracking that module.
3. Cover ALL six modules: DSA Tracker, Projects, Technical Skills, Mock Interviews, Aptitude, and Goals.
4. Prioritize weaker modules, overdue goals, unsolved/low-progress DSA topics, incomplete projects, missing skill categories, low aptitude accuracy, and weak interview dimensions whenever present in the data.
5. Keep every priority strictly one of: "High", "Medium", or "Low".
6. Include 6 items in `module_status` (one per module) and 4 to 6 actionable items in `recommendations`.
7. Output ONLY valid JSON matching the schema below, with no markdown fences or commentary.

STUDENT PREPARATION SNAPSHOT:
{context_json}

{schedule_spec}
"""


def _extract_json_object(raw_text: str) -> dict:
    """Parse JSON from Gemini response text, tolerating accidental code fences."""
    cleaned = (raw_text or "").strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        match = re.search(r"\{.*\}", cleaned, re.DOTALL)
        if not match:
            raise ServiceError(
                "AI service returned an unreadable response. Please try generating again.",
                status_code=502,
            ) from exc
        try:
            parsed = json.loads(match.group(0))
        except json.JSONDecodeError as inner_exc:
            raise ServiceError(
                "AI service returned malformed JSON. Please try generating again.",
                status_code=502,
            ) from inner_exc

    if not isinstance(parsed, dict):
        raise ServiceError(
            "AI service returned an unexpected response format. Please try again.",
            status_code=502,
        )
    return parsed


def _normalize_priority(value: object) -> str:
    raw = str(value or "Medium").strip().lower()
    if raw == "high":
        return "High"
    if raw == "low":
        return "Low"
    return "Medium"


def _normalize_plan_payload(raw: dict, duration_type: str, start_date: date) -> dict:
    """Sanitize Gemini JSON, assign real dates & deterministic activity IDs."""
    default_title = (
        f"7-Day Placement Study Plan ({start_date.strftime('%b %d')})"
        if duration_type == "weekly"
        else f"30-Day Placement Roadmap ({start_date.strftime('%b %Y')})"
    )
    title = str(raw.get("title") or default_title).strip()[:200] or default_title
    summary = str(
        raw.get("summary")
        or "Personalized study plan built from your live placement preparation progress."
    ).strip()

    module_status = []
    for item in raw.get("module_status") or []:
        if not isinstance(item, dict):
            continue
        module_status.append(
            {
                "module": str(item.get("module") or "General").strip(),
                "status": str(item.get("status") or "Needs Focus").strip(),
                "note": str(item.get("note") or "").strip(),
            }
        )

    weak_areas = []
    for item in raw.get("weak_areas") or []:
        if not isinstance(item, dict):
            continue
        area = str(item.get("area") or "").strip()
        if not area:
            continue
        weak_areas.append(
            {
                "area": area,
                "module": str(item.get("module") or "General").strip(),
                "current_status": str(item.get("current_status") or "").strip(),
                "priority": _normalize_priority(item.get("priority")),
            }
        )

    recommendations = []
    for item in raw.get("recommendations") or []:
        if not isinstance(item, dict):
            continue
        weak_area = str(item.get("weak_area") or "").strip()
        why_needed = str(item.get("why_needed") or "").strip()
        if not weak_area and not why_needed:
            continue
        topics = [
            str(t).strip()
            for t in (item.get("recommended_topics") or [])
            if str(t).strip()
        ]
        activities = [
            str(a).strip()
            for a in (item.get("suggested_activities") or [])
            if str(a).strip()
        ]
        recommendations.append(
            {
                "module": str(item.get("module") or "General").strip(),
                "weak_area": weak_area or "General Improvement",
                "why_needed": why_needed,
                "recommended_topics": topics,
                "suggested_activities": activities,
                "priority": _normalize_priority(item.get("priority")),
            }
        )

    total_activities = 0
    plan_data: dict = {"module_status": module_status, "start_date": start_date.isoformat()}

    if duration_type == "weekly":
        raw_days = raw.get("days") if isinstance(raw.get("days"), list) else []
        if not raw_days:
            raise ServiceError(
                "AI response did not include a 7-day schedule. Please try generating again.",
                status_code=502,
            )
        days = []
        for idx, day in enumerate(raw_days[:7]):
            if not isinstance(day, dict):
                continue
            day_date = start_date + timedelta(days=idx)
            day_num = idx + 1
            norm_activities = []
            for a_idx, act in enumerate(day.get("activities") or []):
                if not isinstance(act, dict):
                    continue
                act_title = str(act.get("title") or "").strip()
                if not act_title:
                    continue
                act_id = f"d{day_num}-a{a_idx + 1}"
                norm_activities.append(
                    {
                        "id": act_id,
                        "title": act_title,
                        "module": str(act.get("module") or day.get("focus_module") or "General").strip(),
                        "duration": str(act.get("duration") or "45 min").strip(),
                        "target": str(act.get("target") or "").strip(),
                    }
                )
                total_activities += 1

            days.append(
                {
                    "day_number": day_num,
                    "day_label": f"Day {day_num} · {day_date.strftime('%a')}",
                    "date": day_date.isoformat(),
                    "focus_module": str(day.get("focus_module") or "Mixed Practice").strip(),
                    "topics": [
                        str(t).strip()
                        for t in (day.get("topics") or [])
                        if str(t).strip()
                    ],
                    "study_duration": str(day.get("study_duration") or "2 hours").strip(),
                    "daily_target": str(day.get("daily_target") or "").strip(),
                    "expected_outcome": str(day.get("expected_outcome") or "").strip(),
                    "activities": norm_activities,
                }
            )
        plan_data["end_date"] = (start_date + timedelta(days=max(len(days) - 1, 0))).isoformat()
        plan_data["days"] = days
    else:
        raw_phases = raw.get("phases") if isinstance(raw.get("phases"), list) else []
        if not raw_phases:
            raise ServiceError(
                "AI response did not include a 4-phase monthly roadmap. Please try generating again.",
                status_code=502,
            )
        day_windows = [(0, 6), (7, 13), (14, 20), (21, 29)]
        default_phase_titles = [
            "Week 1: Foundation and identification of weak areas",
            "Week 2: Strengthening concepts and consistent practice",
            "Week 3: Advanced practice, projects and interview preparation",
            "Week 4: Revision, mock tests and performance improvement",
        ]
        phases = []
        for idx, phase in enumerate(raw_phases[:4]):
            if not isinstance(phase, dict):
                continue
            phase_num = idx + 1
            offset_start, offset_end = day_windows[idx]
            win_start = start_date + timedelta(days=offset_start)
            win_end = start_date + timedelta(days=offset_end)
            norm_activities = []
            for a_idx, act in enumerate(phase.get("activities") or []):
                if not isinstance(act, dict):
                    continue
                act_title = str(act.get("title") or "").strip()
                if not act_title:
                    continue
                act_id = f"p{phase_num}-a{a_idx + 1}"
                norm_activities.append(
                    {
                        "id": act_id,
                        "title": act_title,
                        "module": str(act.get("module") or "General").strip(),
                        "day_range": str(act.get("day_range") or f"Days {offset_start + 1}–{offset_end + 1}").strip(),
                        "target": str(act.get("target") or "").strip(),
                    }
                )
                total_activities += 1

            phases.append(
                {
                    "phase_number": phase_num,
                    "title": str(phase.get("title") or default_phase_titles[idx]).strip(),
                    "date_range": f"{win_start.strftime('%b %d')} – {win_end.strftime('%b %d')}",
                    "focus_summary": str(phase.get("focus_summary") or "").strip(),
                    "modules_covered": [
                        str(m).strip()
                        for m in (phase.get("modules_covered") or [])
                        if str(m).strip()
                    ],
                    "weekly_milestone": str(phase.get("weekly_milestone") or "").strip(),
                    "measurable_target": str(phase.get("measurable_target") or "").strip(),
                    "activities": norm_activities,
                }
            )
        plan_data["end_date"] = (start_date + timedelta(days=29)).isoformat()
        plan_data["phases"] = phases

    return {
        "title": title,
        "summary": summary,
        "plan_data": plan_data,
        "weak_areas": weak_areas,
        "recommendations": recommendations,
        "total_activities": total_activities,
    }


def _collect_valid_activity_ids(plan: StudyPlan) -> set[str]:
    valid_ids: set[str] = set()
    data = plan.plan_data or {}
    for day in data.get("days") or []:
        for act in day.get("activities") or []:
            if isinstance(act, dict) and act.get("id"):
                valid_ids.add(str(act["id"]))
    for phase in data.get("phases") or []:
        for act in phase.get("activities") or []:
            if isinstance(act, dict) and act.get("id"):
                valid_ids.add(str(act["id"]))
    return valid_ids


def _call_gemini(prompt: str) -> tuple[str, str]:
    """Call Google Gemini via official google-genai SDK with structured JSON output."""
    api_key = (current_app.config.get("GEMINI_API_KEY") or "").strip()
    if not api_key:
        raise ServiceError(
            "GEMINI_API_KEY is not configured in the backend environment. Add it to backend/.env and restart the server.",
            status_code=503,
        )

    model_name = (current_app.config.get("GEMINI_MODEL") or "gemini-3.5-flash-lite").strip()
    timeout_seconds = max(int(current_app.config.get("GEMINI_TIMEOUT_SECONDS") or 60), 10)
    timeout_ms = timeout_seconds * 1000

    try:
        client = genai.Client(
            api_key=api_key,
            http_options=genai_types.HttpOptions(timeout=timeout_ms),
        )
        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
            config=genai_types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.4,
            ),
        )
    except genai_errors.APIError as exc:
        code = getattr(exc, "code", None)
        message = str(exc)
        current_app.logger.warning("Gemini APIError (code=%s): %s", code, message)
        if code == 429 or "RESOURCE_EXHAUSTED" in message or "quota" in message.lower():
            raise ServiceError(
                "Gemini API rate limit or quota reached. Please wait a moment and try again.",
                status_code=429,
            ) from exc
        if code in (401, 403) or "API_KEY_INVALID" in message:
            raise ServiceError(
                "Gemini API key was rejected. Verify GEMINI_API_KEY in backend/.env.",
                status_code=502,
            ) from exc
        if code in (408, 504) or "DEADLINE_EXCEEDED" in message or "timeout" in message.lower():
            raise ServiceError(
                "Gemini API request timed out. Please try again.",
                status_code=504,
            ) from exc
        raise ServiceError(
            "Unable to generate study plan from Gemini AI right now. Please try again shortly.",
            status_code=502,
        ) from exc
    except TimeoutError as exc:
        raise ServiceError(
            "Gemini API request timed out. Please try again.",
            status_code=504,
        ) from exc
    except Exception as exc:
        err_text = str(exc).lower()
        if "timeout" in err_text or "timed out" in err_text:
            raise ServiceError(
                "Gemini API request timed out. Please try again.",
                status_code=504,
            ) from exc
        current_app.logger.exception("Unexpected Gemini client error: %s", exc)
        raise ServiceError(
            "Failed to communicate with Gemini AI service. Please try again.",
            status_code=502,
        ) from exc

    text = getattr(response, "text", None) or ""
    if not text.strip():
        raise ServiceError(
            "Gemini AI returned an empty response. Please try generating again.",
            status_code=502,
        )
    return text, model_name


def _generate_fallback_plan(context: dict, duration_type: str) -> tuple[dict, str]:
    """Generate a personalized weekly or monthly study plan from actual MySQL context."""
    modules = context.get("modules") or {}
    dsa = modules.get("DSA Tracker") or {}
    proj = modules.get("Projects") or {}
    skills = modules.get("Technical Skills") or {}
    interviews = modules.get("Mock Interviews") or {}
    aptitude = modules.get("Aptitude") or {}
    goals = modules.get("Goals") or {}
    readiness = context.get("readiness") or {}
    recs = context.get("rule_based_recommendations") or []

    unsolved = dsa.get("unsolved_samples") or []
    dsa_topics = [t.get("topic") for t in (dsa.get("by_topic") or []) if t.get("topic")]
    weak_apt_cats = sorted(
        [c for c in (aptitude.get("by_category") or []) if float(c.get("accuracy_pct", 0)) < 75.0],
        key=lambda x: float(x.get("accuracy_pct", 0)),
    )
    missing_skill_cats = skills.get("missing_categories") or []
    active_projects = [
        p for p in (proj.get("projects_list") or []) if p.get("status") != "Completed"
    ]

    module_status = [
        {
            "module": "DSA Tracker",
            "status": "On Track" if dsa.get("total_solved", 0) >= 20 else ("Needs Focus" if dsa.get("has_records") else "Not Tracked"),
            "note": f"{dsa.get('total_solved', 0)}/{dsa.get('total_problems', 0)} problems solved",
        },
        {
            "module": "Projects",
            "status": "On Track" if proj.get("completed_projects", 0) >= 2 else ("Needs Focus" if proj.get("has_records") else "Not Tracked"),
            "note": f"{proj.get('completed_projects', 0)}/{proj.get('total_projects', 0)} projects completed",
        },
        {
            "module": "Technical Skills",
            "status": "On Track" if skills.get("total_skills", 0) >= 8 else ("Needs Focus" if skills.get("has_records") else "Not Tracked"),
            "note": f"{skills.get('total_skills', 0)} skills tracked",
        },
        {
            "module": "Mock Interviews",
            "status": "On Track" if (interviews.get("average_overall_score") or 0) >= 7.5 else ("Needs Focus" if interviews.get("has_records") else "Not Tracked"),
            "note": (
                f"{interviews.get('total_interviews', 0)} rounds · avg {interviews.get('average_overall_score')}/10"
                if interviews.get("has_records")
                else "0 mock interviews recorded"
            ),
        },
        {
            "module": "Aptitude",
            "status": "On Track" if aptitude.get("overall_accuracy_pct", 0) >= 75 else ("Needs Focus" if aptitude.get("has_records") else "Not Tracked"),
            "note": f"{aptitude.get('total_tests', 0)} tests · {aptitude.get('overall_accuracy_pct', 0)}% accuracy",
        },
        {
            "module": "Goals",
            "status": "Needs Focus" if goals.get("overdue_goals", 0) > 0 else ("On Track" if goals.get("has_records") else "Not Tracked"),
            "note": f"{goals.get('completed_goals', 0)}/{goals.get('total_goals', 0)} goals completed",
        },
    ]

    weak_areas = []
    if dsa.get("total_solved", 0) < 30:
        weak_areas.append(
            {
                "area": "DSA Problem Volume",
                "module": "DSA Tracker",
                "current_status": f"{dsa.get('total_solved', 0)} problems solved so far",
                "priority": "High",
            }
        )
    if weak_apt_cats:
        weakest = weak_apt_cats[0]
        weak_areas.append(
            {
                "area": f"{weakest['category']} Accuracy",
                "module": "Aptitude",
                "current_status": f"{weakest['accuracy_pct']}% accuracy across {weakest['tests_count']} tests",
                "priority": "High",
            }
        )
    if not interviews.get("has_records") or (interviews.get("average_overall_score") or 0) < 7.0:
        weak_areas.append(
            {
                "area": "Mock Interview Practice",
                "module": "Mock Interviews",
                "current_status": (
                    f"Average score {interviews.get('average_overall_score')}/10"
                    if interviews.get("has_records")
                    else "No mock interviews logged yet"
                ),
                "priority": "Medium",
            }
        )
    if goals.get("overdue_goals", 0) > 0:
        weak_areas.append(
            {
                "area": "Overdue Goals",
                "module": "Goals",
                "current_status": f"{goals.get('overdue_goals', 0)} overdue goal(s)",
                "priority": "High",
            }
        )

    recommendations = [
        {
            "module": r.get("module") or "DSA Tracker",
            "weak_area": r.get("title") or "Consistent Practice",
            "why_needed": r.get("metric") or "Identified from your current preparation metrics.",
            "recommended_topics": dsa_topics[:3] or ["Arrays", "Strings", "Hashing"],
            "suggested_activities": [r.get("title") or "Complete targeted practice session"],
            "priority": r.get("priority") or "Medium",
        }
        for r in recs[:4]
    ]
    if not recommendations:
        recommendations.append(
            {
                "module": "DSA Tracker",
                "weak_area": "Daily Problem Solving",
                "why_needed": f"Current readiness score is {readiness.get('score', 0)}/100 ({readiness.get('level', 'Developing')}).",
                "recommended_topics": dsa_topics[:3] or ["Arrays", "Strings", "Binary Search"],
                "suggested_activities": ["Solve 2 medium DSA problems daily", "Take the Weekly Aptitude Challenge"],
                "priority": "High",
            }
        )

    dsa_focus_topic = dsa_topics[0] if dsa_topics else "Arrays & Hashing"
    second_dsa_topic = dsa_topics[1] if len(dsa_topics) > 1 else "Strings & Two Pointers"
    apt_focus = weak_apt_cats[0]["category"] if weak_apt_cats else "Quantitative Aptitude"
    proj_focus = active_projects[0]["title"] if active_projects else "Portfolio Project"
    skill_focus = missing_skill_cats[0] if missing_skill_cats else "Core CS & Backend Skills"

    if duration_type == "weekly":
        days_blueprint = [
            ("DSA Tracker", [dsa_focus_topic], "Solve 2 DSA problems", unsolved[0]["title"] if unsolved else f"Practice 2 {dsa_focus_topic} problems"),
            ("Aptitude", [apt_focus], "Timed aptitude drill", f"Complete a 20-question {apt_focus} set"),
            ("Projects", ["Implementation & Git"], "Advance project milestone", f"Ship next feature milestone for {proj_focus}"),
            ("DSA Tracker", [second_dsa_topic], "Medium difficulty practice", unsolved[1]["title"] if len(unsolved) > 1 else f"Solve 2 {second_dsa_topic} problems"),
            ("Technical Skills", [skill_focus], "Skill revision & notes", f"Review and log progress in {skill_focus}"),
            ("Mock Interviews", ["Technical & Behavioral"], "Simulate interview round", "Complete 1 timed mock interview and log feedback"),
            ("Goals", ["Weekly Review"], "Audit weekly progress", "Update goal progress and take the Weekly Aptitude Challenge"),
        ]
        days = []
        for idx, (mod, topics, daily_target, primary_title) in enumerate(days_blueprint, start=1):
            days.append(
                {
                    "day_number": idx,
                    "focus_module": mod,
                    "topics": topics,
                    "study_duration": "2 hours",
                    "daily_target": daily_target,
                    "expected_outcome": f"Measurable progress in {mod}",
                    "activities": [
                        {
                            "title": primary_title,
                            "module": mod,
                            "duration": "75 min",
                            "target": daily_target,
                        },
                        {
                            "title": "Review mistakes & update tracker",
                            "module": "Goals" if mod != "Goals" else "DSA Tracker",
                            "duration": "30 min",
                            "target": "Log notes and progress",
                        },
                    ],
                }
            )
        return (
            {
                "title": f"Personalized 7-Day Placement Sprint (Readiness {readiness.get('score', 0)}/100)",
                "summary": (
                    f"Data-driven 7-day plan tailored to your {readiness.get('level', 'Developing')} "
                    f"profile ({dsa.get('total_solved', 0)} DSA solved, {aptitude.get('overall_accuracy_pct', 0)}% aptitude accuracy)."
                ),
                "module_status": module_status,
                "days": days,
                "weak_areas": weak_areas,
                "recommendations": recommendations,
            },
            "cadence-rule-engine",
        )

    phases = [
        {
            "phase_number": 1,
            "title": "Week 1: Foundation and identification of weak areas",
            "focus_summary": f"Close core gaps in {dsa_focus_topic} and {apt_focus}.",
            "modules_covered": ["DSA Tracker", "Aptitude", "Goals"],
            "weekly_milestone": "Establish daily practice cadence",
            "measurable_target": "10 DSA problems + 2 aptitude sets",
            "activities": [
                {"title": f"Solve 10 {dsa_focus_topic} problems", "module": "DSA Tracker", "day_range": "Days 1–5", "target": "10 problems"},
                {"title": f"Drill {apt_focus} accuracy", "module": "Aptitude", "day_range": "Days 3–7", "target": "2 practice tests"},
            ],
        },
        {
            "phase_number": 2,
            "title": "Week 2: Strengthening concepts and consistent practice",
            "focus_summary": f"Deepen {second_dsa_topic} and strengthen {skill_focus}.",
            "modules_covered": ["DSA Tracker", "Technical Skills", "Aptitude"],
            "weekly_milestone": "Raise medium-problem confidence",
            "measurable_target": "12 DSA problems + 2 skills updated",
            "activities": [
                {"title": f"Practice {second_dsa_topic} patterns", "module": "DSA Tracker", "day_range": "Days 8–12", "target": "12 problems"},
                {"title": f"Add & upgrade {skill_focus}", "module": "Technical Skills", "day_range": "Days 10–14", "target": "2 skills"},
            ],
        },
        {
            "phase_number": 3,
            "title": "Week 3: Advanced practice, projects and interview preparation",
            "focus_summary": f"Advance {proj_focus} and run structured mock interviews.",
            "modules_covered": ["Projects", "Mock Interviews", "DSA Tracker"],
            "weekly_milestone": "Ship project milestone and complete mock rounds",
            "measurable_target": "1 project milestone + 2 mock interviews",
            "activities": [
                {"title": f"Complete next milestone on {proj_focus}", "module": "Projects", "day_range": "Days 15–19", "target": "1 milestone"},
                {"title": "Complete 2 timed mock interviews", "module": "Mock Interviews", "day_range": "Days 17–21", "target": "2 interviews"},
            ],
        },
        {
            "phase_number": 4,
            "title": "Week 4: Revision, mock tests and performance improvement",
            "focus_summary": "Consolidate weak topics, complete Weekly Aptitude Challenge, and close goals.",
            "modules_covered": ["Aptitude", "Goals", "Mock Interviews"],
            "weekly_milestone": "Full placement-readiness check",
            "measurable_target": "Weekly challenge + goal review",
            "activities": [
                {"title": "Take Weekly Aptitude Challenge & review solutions", "module": "Aptitude", "day_range": "Days 22–26", "target": "1 challenge"},
                {"title": "Review overdue/active goals and update progress", "module": "Goals", "day_range": "Days 25–30", "target": "100% goal audit"},
            ],
        },
    ]
    return (
        {
            "title": f"Personalized 30-Day Placement Roadmap (Readiness {readiness.get('score', 0)}/100)",
            "summary": (
                f"Structured 4-phase roadmap built from your current records across all 6 modules."
            ),
            "module_status": module_status,
            "phases": phases,
            "weak_areas": weak_areas,
            "recommendations": recommendations,
        },
        "cadence-rule-engine",
    )


def generate_and_save_study_plan(student_id: int, duration_type: str) -> dict:
    """Build student context from MySQL, call Gemini AI (with safe fallback), persist plan, and return it."""
    norm_duration = str(duration_type or "").strip().lower()
    if norm_duration not in STUDY_PLAN_DURATIONS:
        raise ServiceError(
            "Validation failed",
            errors={"duration_type": "duration_type must be 'weekly' or 'monthly'."},
            status_code=400,
        )

    context = _collect_student_context(student_id)
    prompt = _build_prompt(context, norm_duration)
    try:
        raw_text, model_name = _call_gemini(prompt)
        parsed = _extract_json_object(raw_text)
    except ServiceError as exc:
        if exc.status_code != 503:
            raise
        parsed, model_name = _generate_fallback_plan(context, norm_duration)
    normalized = _normalize_plan_payload(parsed, norm_duration, date.today())

    plan = StudyPlan(
        student_id=student_id,
        duration_type=norm_duration,
        title=normalized["title"],
        summary=normalized["summary"],
        model_name=model_name,
        plan_data=normalized["plan_data"],
        completed_activities=[],
        total_activities=normalized["total_activities"],
        completed_count=0,
        completion_percentage=0.0,
        weak_areas=normalized["weak_areas"],
        recommendations=normalized["recommendations"],
        student_snapshot={
            "readiness_score": context["readiness"]["score"],
            "readiness_level": context["readiness"]["level"],
            "modules_tracked": {
                mod: data["has_records"] for mod, data in context["modules"].items()
            },
        },
    )
    db.session.add(plan)
    db.session.commit()
    return plan.to_dict(include_details=True)


def list_study_plans(
    student_id: int,
    duration_type: str | None = None,
    limit: int = 20,
) -> list[dict]:
    """List previously generated study plans belonging to the authenticated student."""
    _ensure_active_student(student_id)
    query = StudyPlan.query.filter_by(student_id=student_id)
    if duration_type:
        norm = duration_type.strip().lower()
        if norm not in STUDY_PLAN_DURATIONS:
            raise ServiceError(
                "Validation failed",
                errors={"duration_type": "duration_type must be 'weekly' or 'monthly'."},
                status_code=400,
            )
        query = query.filter_by(duration_type=norm)

    safe_limit = min(max(int(limit or 20), 1), 50)
    plans = query.order_by(StudyPlan.created_at.desc()).limit(safe_limit).all()
    return [plan.to_dict(include_details=False) for plan in plans]


def get_study_plan_by_id(student_id: int, plan_id: int) -> dict:
    """Return a single study plan owned by the authenticated student."""
    _ensure_active_student(student_id)
    plan = StudyPlan.query.filter_by(plan_id=plan_id, student_id=student_id).first()
    if plan is None:
        raise ServiceError("Study plan not found", status_code=404)
    return plan.to_dict(include_details=True)


def update_study_plan_progress(
    student_id: int,
    plan_id: int,
    activity_id: str | None = None,
    completed: bool | None = None,
    completed_activities: list[str] | None = None,
) -> dict:
    """Toggle or replace completed activity IDs and recompute completion percentage."""
    _ensure_active_student(student_id)
    plan = StudyPlan.query.filter_by(plan_id=plan_id, student_id=student_id).first()
    if plan is None:
        raise ServiceError("Study plan not found", status_code=404)

    valid_ids = _collect_valid_activity_ids(plan)
    current_completed = {
        str(item) for item in (plan.completed_activities or []) if str(item) in valid_ids
    }

    if completed_activities is not None:
        if not isinstance(completed_activities, list):
            raise ServiceError(
                "Validation failed",
                errors={"completed_activities": "Must be a list of activity IDs."},
                status_code=400,
            )
        unknown = [str(x) for x in completed_activities if str(x) not in valid_ids]
        if unknown:
            raise ServiceError(
                "Validation failed",
                errors={"completed_activities": f"Unknown activity ID(s): {', '.join(unknown)}"},
                status_code=400,
            )
        next_completed = {str(x) for x in completed_activities}
    elif activity_id is not None:
        clean_id = str(activity_id).strip()
        if clean_id not in valid_ids:
            raise ServiceError(
                "Validation failed",
                errors={"activity_id": f"Activity '{clean_id}' does not belong to this study plan."},
                status_code=400,
            )
        if not isinstance(completed, bool):
            raise ServiceError(
                "Validation failed",
                errors={"completed": "completed must be a boolean."},
                status_code=400,
            )
        next_completed = set(current_completed)
        if completed:
            next_completed.add(clean_id)
        else:
            next_completed.discard(clean_id)
    else:
        raise ServiceError(
            "Validation failed",
            errors={
                "activity_id": "Provide either 'activity_id' with 'completed' or 'completed_activities'."
            },
            status_code=400,
        )

    total = len(valid_ids)
    done = len(next_completed)
    pct = round((done / total) * 100.0, 2) if total > 0 else 0.0

    plan.completed_activities = sorted(next_completed)
    plan.total_activities = total
    plan.completed_count = done
    plan.completion_percentage = pct
    db.session.commit()

    return plan.to_dict(include_details=True)


def delete_study_plan(student_id: int, plan_id: int) -> None:
    """Delete a study plan belonging to the authenticated student."""
    _ensure_active_student(student_id)
    plan = StudyPlan.query.filter_by(plan_id=plan_id, student_id=student_id).first()
    if plan is None:
        raise ServiceError("Study plan not found", status_code=404)
    db.session.delete(plan)
    db.session.commit()
