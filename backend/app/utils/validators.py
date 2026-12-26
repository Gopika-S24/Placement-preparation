from datetime import date
import math
import re
from urllib.parse import urlparse

from flask import request
from flask_jwt_extended import get_jwt_identity

from app.models.aptitude_test import APTITUDE_CATEGORIES
from app.models.dsa_problem import (
    DSA_DIFFICULTIES,
    DSA_PLATFORMS,
    DSA_STATUSES,
    DSA_TOPICS,
)
from app.models.goal import GOAL_STATUSES, GOAL_TYPES
from app.models.mock_interview import INTERVIEW_TYPES
from app.models.project import PROJECT_STATUSES
from app.models.technical_skill import PROFICIENCY_LEVELS, SKILL_CATEGORIES

USERNAME_RE = re.compile(r"^[a-zA-Z0-9_.-]{3,50}$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PHONE_RE = re.compile(r"^[0-9+\-\s()]{7,20}$")

PROFILE_STRING_SPECS = {
    "full_name": (2, 120, True),
    "college_name": (2, 180, True),
    "degree": (2, 100, True),
    "branch": (2, 100, True),
    "target_role": (1, 120, False),
    "preferred_language": (1, 50, False),
    "bio": (1, 2000, False),
    "leetcode_username": (1, 80, False),
}

PROFILE_URL_FIELDS = ("github_url", "linkedin_url", "portfolio_url")


def get_authenticated_student_id() -> int:
    """Return the authenticated student ID strictly from the verified JWT identity."""
    return int(get_jwt_identity())


def parse_json_body() -> tuple[dict | None, str | None]:
    """Safely parse a JSON object request body."""
    if not request.is_json:
        return None, "Request Content-Type must be application/json"
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return None, "Request body must be a valid JSON object"
    return data, None


def validate_username(raw_value) -> tuple[str | None, str | None]:
    """Validate registration/login username format."""
    if not isinstance(raw_value, str) or not raw_value.strip():
        return None, "Username is required"
    username = raw_value.strip()
    if not USERNAME_RE.match(username):
        return (
            None,
            "Username must be 3-50 characters and contain only letters, digits, _, ., or -",
        )
    return username, None


def validate_password(raw_value) -> tuple[str | None, str | None]:
    """Validate registration password strength."""
    if not isinstance(raw_value, str) or not raw_value:
        return None, "Password is required"
    if len(raw_value) < 8 or len(raw_value) > 128:
        return None, "Password must be between 8 and 128 characters"
    if not any(ch.isalpha() for ch in raw_value) or not any(
        ch.isdigit() for ch in raw_value
    ):
        return None, "Password must contain at least one letter and one digit"
    return raw_value, None


def _normalize_optional_str(value) -> str | None:
    if value is None:
        return None
    if not isinstance(value, str):
        return value
    stripped = value.strip()
    return stripped if stripped else None


def _is_valid_http_url(url: str) -> bool:
    parsed = urlparse(url)
    return parsed.scheme in {"http", "https"} and bool(parsed.netloc)


def validate_profile_payload(
    payload: dict, is_setup: bool
) -> tuple[dict, dict[str, str]]:
    """Validate and normalize profile fields for setup (POST) and edit (PUT)."""
    cleaned: dict = {}
    errors: dict[str, str] = {}

    for field, (min_len, max_len, required) in PROFILE_STRING_SPECS.items():
        if field not in payload:
            if is_setup and required:
                errors[field] = f"{field} is required"
            continue

        raw = _normalize_optional_str(payload[field])
        if raw is None:
            if required:
                errors[field] = f"{field} cannot be empty"
            else:
                cleaned[field] = None
            continue

        if not isinstance(raw, str):
            errors[field] = f"{field} must be a string"
        elif len(raw) < min_len or len(raw) > max_len:
            errors[field] = f"{field} must be between {min_len} and {max_len} characters"
        else:
            cleaned[field] = raw

    if "email" in payload:
        raw_email = _normalize_optional_str(payload["email"])
        if raw_email is None:
            errors["email"] = "email cannot be empty"
        elif not isinstance(raw_email, str) or len(raw_email) > 150 or not EMAIL_RE.match(raw_email):
            errors["email"] = "Invalid email address"
        else:
            cleaned["email"] = raw_email.lower()
    elif is_setup:
        errors["email"] = "email is required"

    if "graduation_year" in payload:
        year = payload["graduation_year"]
        if isinstance(year, bool) or not isinstance(year, int):
            errors["graduation_year"] = "graduation_year must be an integer"
        elif year < 2000 or year > 2100:
            errors["graduation_year"] = "graduation_year must be between 2000 and 2100"
        else:
            cleaned["graduation_year"] = year
    elif is_setup:
        errors["graduation_year"] = "graduation_year is required"

    if "phone" in payload:
        phone = _normalize_optional_str(payload["phone"])
        if phone is None:
            cleaned["phone"] = None
        elif not isinstance(phone, str) or not PHONE_RE.match(phone):
            errors["phone"] = "phone must be 7-20 valid phone characters"
        else:
            cleaned["phone"] = phone

    if "cgpa" in payload:
        cgpa = payload["cgpa"]
        if cgpa is None or cgpa == "":
            cleaned["cgpa"] = None
        elif isinstance(cgpa, bool) or not isinstance(cgpa, (int, float)):
            errors["cgpa"] = "cgpa must be a number between 0.00 and 10.00"
        elif cgpa < 0.0 or cgpa > 10.0:
            errors["cgpa"] = "cgpa must be between 0.00 and 10.00"
        else:
            cleaned["cgpa"] = round(float(cgpa), 2)

    for url_field in PROFILE_URL_FIELDS:
        if url_field not in payload:
            continue
        url_val = _normalize_optional_str(payload[url_field])
        if url_val is None:
            cleaned[url_field] = None
        elif not isinstance(url_val, str) or len(url_val) > 255 or not _is_valid_http_url(url_val):
            errors[url_field] = f"{url_field} must be a valid http or https URL (max 255 chars)"
        else:
            cleaned[url_field] = url_val

    return cleaned, errors


def _validate_enum(value, allowed: tuple[str, ...], field: str, errors: dict[str, str]):
    if not isinstance(value, str) or value.strip() not in allowed:
        errors[field] = f"Invalid {field}. Allowed values: {', '.join(allowed)}"
        return None
    return value.strip()


def _parse_iso_date(raw_val, field: str, errors: dict[str, str]) -> date | None:
    if not isinstance(raw_val, str) or not raw_val.strip():
        errors[field] = f"{field} must be a valid YYYY-MM-DD date string"
        return None
    try:
        return date.fromisoformat(raw_val.strip())
    except ValueError:
        errors[field] = f"{field} must be a valid YYYY-MM-DD date"
        return None


def validate_dsa_payload(payload: dict, is_create: bool) -> tuple[dict, dict[str, str]]:
    """Validate and normalize DSA problem payloads for create (POST) and edit (PUT)."""
    cleaned: dict = {}
    errors: dict[str, str] = {}

    if "title" in payload:
        title = _normalize_optional_str(payload["title"])
        if title is None or not isinstance(title, str) or len(title) < 2 or len(title) > 200:
            errors["title"] = "title must be between 2 and 200 characters"
        else:
            cleaned["title"] = title
    elif is_create:
        errors["title"] = "title is required"

    enum_specs = (
        ("platform", DSA_PLATFORMS, True),
        ("difficulty", DSA_DIFFICULTIES, True),
        ("topic", DSA_TOPICS, True),
        ("solving_status", DSA_STATUSES, False),
    )
    for field, allowed, required in enum_specs:
        if field in payload:
            val = _validate_enum(payload[field], allowed, field, errors)
            if val is not None:
                cleaned[field] = val
        elif is_create:
            if required:
                errors[field] = f"{field} is required"
            elif field == "solving_status":
                cleaned["solving_status"] = "Solved"

    if "problem_url" in payload:
        url_val = _normalize_optional_str(payload["problem_url"])
        if url_val is None:
            cleaned["problem_url"] = None
        elif not isinstance(url_val, str) or len(url_val) > 500 or not _is_valid_http_url(url_val):
            errors["problem_url"] = "problem_url must be a valid http or https URL (max 500 chars)"
        else:
            cleaned["problem_url"] = url_val

    if "solving_date" in payload:
        raw_date = _normalize_optional_str(payload["solving_date"])
        if raw_date is None:
            cleaned["solving_date"] = None
        else:
            parsed = _parse_iso_date(raw_date, "solving_date", errors)
            if parsed is not None:
                cleaned["solving_date"] = parsed
    elif is_create and cleaned.get("solving_status") == "Solved":
        cleaned["solving_date"] = date.today()

    if "notes" in payload:
        notes = _normalize_optional_str(payload["notes"])
        if notes is None:
            cleaned["notes"] = None
        elif not isinstance(notes, str) or len(notes) > 5000:
            errors["notes"] = "notes must be a string up to 5000 characters"
        else:
            cleaned["notes"] = notes

    return cleaned, errors


def _parse_pagination_and_sort(
    args,
    allowed_sort_by: tuple[str, ...],
    default_sort_by: str,
    params: dict,
    errors: dict[str, str],
) -> None:
    """Validate common pagination and sorting query parameters."""
    raw_page = args.get("page", "1")
    try:
        page = int(raw_page)
        if page < 1:
            raise ValueError
        params["page"] = page
    except (TypeError, ValueError):
        errors["page"] = "page must be an integer >= 1"

    raw_per_page = args.get("per_page", "10")
    try:
        per_page = int(raw_per_page)
        if per_page < 1 or per_page > 100:
            raise ValueError
        params["per_page"] = per_page
    except (TypeError, ValueError):
        errors["per_page"] = "per_page must be an integer between 1 and 100"

    sort_by = (args.get("sort_by") or default_sort_by).strip()
    if sort_by not in allowed_sort_by:
        errors["sort_by"] = f"sort_by must be one of: {', '.join(allowed_sort_by)}"
    else:
        params["sort_by"] = sort_by

    sort_order = (args.get("sort_order") or "desc").strip().lower()
    if sort_order not in {"asc", "desc"}:
        errors["sort_order"] = "sort_order must be 'asc' or 'desc'"
    else:
        params["sort_order"] = sort_order


def validate_dsa_query_params(args) -> tuple[dict, dict[str, str]]:
    """Validate pagination, filtering, and sorting query parameters for GET /api/dsa."""
    params: dict = {}
    errors: dict[str, str] = {}

    _parse_pagination_and_sort(
        args, ("solving_date", "created_at", "difficulty"), "solving_date", params, errors
    )

    for field, allowed in (
        ("platform", DSA_PLATFORMS),
        ("difficulty", DSA_DIFFICULTIES),
        ("topic", DSA_TOPICS),
        ("solving_status", DSA_STATUSES),
    ):
        val = args.get(field)
        if val is not None and val.strip():
            valid_val = _validate_enum(val, allowed, field, errors)
            if valid_val is not None:
                params[field] = valid_val

    for date_field in ("start_date", "end_date"):
        raw_d = args.get(date_field)
        if raw_d is not None and raw_d.strip():
            parsed = _parse_iso_date(raw_d, date_field, errors)
            if parsed is not None:
                params[date_field] = parsed

    if "start_date" in params and "end_date" in params:
        if params["start_date"] > params["end_date"]:
            errors["start_date"] = "start_date must be on or before end_date"

    search = args.get("search")
    if search is not None and search.strip():
        params["search"] = search.strip()

    return params, errors


def validate_project_payload(payload: dict, is_create: bool) -> tuple[dict, dict[str, str]]:
    """Validate and normalize project payloads for create (POST) and edit (PUT)."""
    cleaned: dict = {}
    errors: dict[str, str] = {}

    if "title" in payload:
        title = _normalize_optional_str(payload["title"])
        if title is None or not isinstance(title, str) or len(title) < 2 or len(title) > 200:
            errors["title"] = "title must be between 2 and 200 characters"
        else:
            cleaned["title"] = title
    elif is_create:
        errors["title"] = "title is required"

    if "description" in payload:
        desc = _normalize_optional_str(payload["description"])
        if desc is None or not isinstance(desc, str) or len(desc) < 5 or len(desc) > 5000:
            errors["description"] = "description must be between 5 and 5000 characters"
        else:
            cleaned["description"] = desc
    elif is_create:
        errors["description"] = "description is required"

    if "technologies_used" in payload:
        raw_techs = payload["technologies_used"]
        if not isinstance(raw_techs, list) or len(raw_techs) == 0:
            errors["technologies_used"] = "technologies_used must be a non-empty array of strings"
        else:
            techs = []
            seen = set()
            invalid_item = False
            for item in raw_techs:
                if not isinstance(item, str) or not item.strip():
                    invalid_item = True
                    break
                val = item.strip()
                if val.lower() not in seen:
                    seen.add(val.lower())
                    techs.append(val)
            if invalid_item or not techs:
                errors["technologies_used"] = "Each item in technologies_used must be a non-empty string"
            else:
                cleaned["technologies_used"] = techs
    elif is_create:
        errors["technologies_used"] = "technologies_used is required"

    for url_field in ("github_url", "deployment_url"):
        if url_field not in payload:
            continue
        url_val = _normalize_optional_str(payload[url_field])
        if url_val is None:
            cleaned[url_field] = None
        elif not isinstance(url_val, str) or len(url_val) > 500 or not _is_valid_http_url(url_val):
            errors[url_field] = f"{url_field} must be a valid http or https URL (max 500 chars)"
        else:
            cleaned[url_field] = url_val

    if "project_status" in payload:
        val = _validate_enum(payload["project_status"], PROJECT_STATUSES, "project_status", errors)
        if val is not None:
            cleaned["project_status"] = val
    elif is_create:
        cleaned["project_status"] = "In Progress"

    if "start_date" in payload:
        parsed_start = _parse_iso_date(payload["start_date"], "start_date", errors)
        if parsed_start is not None:
            cleaned["start_date"] = parsed_start
    elif is_create:
        errors["start_date"] = "start_date is required"

    if "completion_date" in payload:
        raw_comp = _normalize_optional_str(payload["completion_date"])
        if raw_comp is None:
            cleaned["completion_date"] = None
        else:
            parsed_comp = _parse_iso_date(raw_comp, "completion_date", errors)
            if parsed_comp is not None:
                cleaned["completion_date"] = parsed_comp

    if (
        "start_date" in cleaned
        and cleaned.get("completion_date") is not None
        and cleaned["completion_date"] < cleaned["start_date"]
    ):
        errors["completion_date"] = "completion_date must be on or after start_date"

    if "skill_ids" in payload:
        raw_ids = payload["skill_ids"]
        if raw_ids is None:
            cleaned["skill_ids"] = []
        elif not isinstance(raw_ids, list) or any(
            isinstance(x, bool) or not isinstance(x, int) or x <= 0 for x in raw_ids
        ):
            errors["skill_ids"] = "skill_ids must be an array of positive integers"
        else:
            cleaned["skill_ids"] = list(dict.fromkeys(raw_ids))

    return cleaned, errors


def validate_project_query_params(args) -> tuple[dict, dict[str, str]]:
    """Validate pagination, filtering, and sorting query params for GET /api/projects."""
    params: dict = {}
    errors: dict[str, str] = {}

    _parse_pagination_and_sort(args, ("start_date", "created_at"), "start_date", params, errors)

    status = args.get("project_status")
    if status is not None and status.strip():
        valid_status = _validate_enum(status, PROJECT_STATUSES, "project_status", errors)
        if valid_status is not None:
            params["project_status"] = valid_status

    search = args.get("search")
    if search is not None and search.strip():
        params["search"] = search.strip()

    return params, errors


def validate_skill_payload(payload: dict, is_create: bool) -> tuple[dict, dict[str, str]]:
    """Validate and normalize technical skill payloads for create (POST) and edit (PUT)."""
    cleaned: dict = {}
    errors: dict[str, str] = {}

    if "skill_name" in payload:
        name = _normalize_optional_str(payload["skill_name"])
        if name is None or not isinstance(name, str) or len(name) < 1 or len(name) > 100:
            errors["skill_name"] = "skill_name must be between 1 and 100 characters"
        else:
            cleaned["skill_name"] = name
    elif is_create:
        errors["skill_name"] = "skill_name is required"

    for field, allowed in (
        ("skill_category", SKILL_CATEGORIES),
        ("proficiency_level", PROFICIENCY_LEVELS),
    ):
        if field in payload:
            val = _validate_enum(payload[field], allowed, field, errors)
            if val is not None:
                cleaned[field] = val
        elif is_create:
            errors[field] = f"{field} is required"

    return cleaned, errors


def validate_skill_query_params(args) -> tuple[dict, dict[str, str]]:
    """Validate filtering query parameters for GET /api/skills."""
    params: dict = {}
    errors: dict[str, str] = {}

    for field, allowed in (
        ("skill_category", SKILL_CATEGORIES),
        ("proficiency_level", PROFICIENCY_LEVELS),
    ):
        val = args.get(field)
        if val is not None and val.strip():
            valid_val = _validate_enum(val, allowed, field, errors)
            if valid_val is not None:
                params[field] = valid_val

    search = args.get("search")
    if search is not None and search.strip():
        params["search"] = search.strip()

    return params, errors


INTERVIEW_SCORE_FIELDS = (
    "technical_score",
    "problem_solving_score",
    "communication_score",
    "hr_score",
)


def validate_interview_payload(payload: dict, is_create: bool) -> tuple[dict, dict[str, str]]:
    """Validate and normalize mock interview payloads for create (POST) and edit (PUT)."""
    cleaned: dict = {}
    errors: dict[str, str] = {}

    if "interview_date" in payload:
        parsed_date = _parse_iso_date(payload["interview_date"], "interview_date", errors)
        if parsed_date is not None:
            cleaned["interview_date"] = parsed_date
    elif is_create:
        errors["interview_date"] = "interview_date is required"

    if "company_name" in payload:
        company = _normalize_optional_str(payload["company_name"])
        if (
            company is None
            or not isinstance(company, str)
            or len(company) < 2
            or len(company) > 150
        ):
            errors["company_name"] = "company_name must be between 2 and 150 characters"
        else:
            cleaned["company_name"] = company
    elif is_create:
        errors["company_name"] = "company_name is required"

    if "interview_type" in payload:
        val = _validate_enum(
            payload["interview_type"], INTERVIEW_TYPES, "interview_type", errors
        )
        if val is not None:
            cleaned["interview_type"] = val
    elif is_create:
        errors["interview_type"] = "interview_type is required"

    for score_field in INTERVIEW_SCORE_FIELDS:
        if score_field not in payload:
            if is_create:
                errors[score_field] = f"{score_field} is required"
            continue

        raw_score = payload[score_field]
        if (
            isinstance(raw_score, bool)
            or not isinstance(raw_score, (int, float))
            or not math.isfinite(raw_score)
        ):
            errors[score_field] = f"{score_field} must be a number between 0.00 and 10.00"
        elif raw_score < 0.0 or raw_score > 10.0:
            errors[score_field] = f"{score_field} must be between 0.00 and 10.00"
        else:
            cleaned[score_field] = round(float(raw_score), 2)

    for text_field in ("feedback", "improvement_notes"):
        if text_field not in payload:
            continue
        text_val = _normalize_optional_str(payload[text_field])
        if text_val is None:
            cleaned[text_field] = None
        elif not isinstance(text_val, str) or len(text_val) > 5000:
            errors[text_field] = f"{text_field} must be a string up to 5000 characters"
        else:
            cleaned[text_field] = text_val

    return cleaned, errors


def validate_interview_query_params(args) -> tuple[dict, dict[str, str]]:
    """Validate pagination, filtering, and sorting query params for GET /api/interviews."""
    params: dict = {}
    errors: dict[str, str] = {}

    _parse_pagination_and_sort(
        args, ("interview_date", "created_at"), "interview_date", params, errors
    )

    interview_type = args.get("interview_type")
    if interview_type is not None and interview_type.strip():
        valid_type = _validate_enum(
            interview_type, INTERVIEW_TYPES, "interview_type", errors
        )
        if valid_type is not None:
            params["interview_type"] = valid_type

    company_name = args.get("company_name") or args.get("company")
    if company_name is not None and company_name.strip():
        params["company_name"] = company_name.strip()

    for date_field in ("start_date", "end_date"):
        raw_d = args.get(date_field)
        if raw_d is not None and raw_d.strip():
            parsed = _parse_iso_date(raw_d, date_field, errors)
            if parsed is not None:
                params[date_field] = parsed

    if "start_date" in params and "end_date" in params:
        if params["start_date"] > params["end_date"]:
            errors["start_date"] = "start_date must be on or before end_date"

    return params, errors


def _validate_int_field(
    payload: dict, field: str, min_val: int, is_create: bool, errors: dict[str, str]
) -> int | None:
    if field not in payload:
        if is_create:
            errors[field] = f"{field} is required"
        return None
    val = payload[field]
    if isinstance(val, bool) or not isinstance(val, int):
        errors[field] = f"{field} must be an integer >= {min_val}"
        return None
    if val < min_val:
        errors[field] = f"{field} must be >= {min_val}"
        return None
    return val


def validate_aptitude_payload(payload: dict, is_create: bool) -> tuple[dict, dict[str, str]]:
    """Validate and normalize aptitude test payloads for create (POST) and edit (PUT)."""
    cleaned: dict = {}
    errors: dict[str, str] = {}

    if "test_date" in payload:
        parsed_date = _parse_iso_date(payload["test_date"], "test_date", errors)
        if parsed_date is not None:
            cleaned["test_date"] = parsed_date
    elif is_create:
        errors["test_date"] = "test_date is required"

    if "category" in payload:
        val = _validate_enum(
            payload["category"], APTITUDE_CATEGORIES, "category", errors
        )
        if val is not None:
            cleaned["category"] = val
    elif is_create:
        errors["category"] = "category is required"

    total_q = _validate_int_field(payload, "total_questions", 1, is_create, errors)
    if total_q is not None:
        cleaned["total_questions"] = total_q

    correct_q = _validate_int_field(payload, "correct_answers", 0, is_create, errors)
    if correct_q is not None:
        cleaned["correct_answers"] = correct_q

    incorrect_q = _validate_int_field(
        payload, "incorrect_answers", 0, is_create, errors
    )
    if incorrect_q is not None:
        cleaned["incorrect_answers"] = incorrect_q

    unattempted_q = _validate_int_field(
        payload, "unattempted_questions", 0, False, errors
    )

    if (
        total_q is not None
        and correct_q is not None
        and incorrect_q is not None
    ):
        if correct_q + incorrect_q > total_q:
            errors["correct_answers"] = (
                "correct_answers + incorrect_answers cannot exceed total_questions"
            )
        elif unattempted_q is not None and (
            correct_q + incorrect_q + unattempted_q != total_q
        ):
            errors["unattempted_questions"] = (
                "correct_answers + incorrect_answers + unattempted_questions must equal total_questions"
            )

    if "score" in payload:
        raw_score = payload["score"]
        if (
            isinstance(raw_score, bool)
            or not isinstance(raw_score, (int, float))
            or not math.isfinite(raw_score)
        ):
            errors["score"] = "score must be a number >= 0.00"
        elif raw_score < 0.0 or raw_score > 9999.99:
            errors["score"] = "score must be between 0.00 and 9999.99"
        else:
            cleaned["score"] = round(float(raw_score), 2)
    elif is_create:
        errors["score"] = "score is required"

    time_taken = _validate_int_field(payload, "time_taken", 1, is_create, errors)
    if time_taken is not None:
        cleaned["time_taken"] = time_taken

    if unattempted_q is not None:
        cleaned["_unattempted_questions"] = unattempted_q

    return cleaned, errors


def validate_aptitude_query_params(args) -> tuple[dict, dict[str, str]]:
    """Validate pagination, filtering, and sorting query params for GET /api/aptitude."""
    params: dict = {}
    errors: dict[str, str] = {}

    _parse_pagination_and_sort(
        args, ("test_date", "score", "created_at"), "test_date", params, errors
    )

    category = args.get("category")
    if category is not None and category.strip():
        valid_cat = _validate_enum(category, APTITUDE_CATEGORIES, "category", errors)
        if valid_cat is not None:
            params["category"] = valid_cat

    for date_field in ("start_date", "end_date"):
        raw_d = args.get(date_field)
        if raw_d is not None and raw_d.strip():
            parsed = _parse_iso_date(raw_d, date_field, errors)
            if parsed is not None:
                params[date_field] = parsed

    if "start_date" in params and "end_date" in params:
        if params["start_date"] > params["end_date"]:
            errors["start_date"] = "start_date must be on or before end_date"

    search = args.get("search")
    if search is not None and search.strip():
        params["search"] = search.strip()

    return params, errors


def validate_goal_payload(payload: dict, is_create: bool) -> tuple[dict, dict[str, str]]:
    """Validate and normalize goal payloads for create (POST) and edit (PUT)."""
    cleaned: dict = {}
    errors: dict[str, str] = {}

    if "title" in payload:
        title = _normalize_optional_str(payload["title"])
        if title is None or not isinstance(title, str) or len(title) < 2 or len(title) > 200:
            errors["title"] = "title must be between 2 and 200 characters"
        else:
            cleaned["title"] = title
    elif is_create:
        errors["title"] = "title is required"

    if "description" in payload:
        desc = _normalize_optional_str(payload["description"])
        if desc is None:
            cleaned["description"] = None
        elif not isinstance(desc, str) or len(desc) > 2000:
            errors["description"] = "description must be a string up to 2000 characters"
        else:
            cleaned["description"] = desc

    if "goal_type" in payload:
        val = _validate_enum(payload["goal_type"], GOAL_TYPES, "goal_type", errors)
        if val is not None:
            cleaned["goal_type"] = val
    elif is_create:
        errors["goal_type"] = "goal_type is required"

    target_val = _validate_int_field(payload, "target_value", 1, is_create, errors)
    if target_val is not None:
        cleaned["target_value"] = target_val

    if "current_progress" in payload:
        curr_val = _validate_int_field(payload, "current_progress", 0, False, errors)
        if curr_val is not None:
            cleaned["current_progress"] = curr_val
    elif is_create:
        cleaned["current_progress"] = 0

    if "start_date" in payload:
        parsed_start = _parse_iso_date(payload["start_date"], "start_date", errors)
        if parsed_start is not None:
            cleaned["start_date"] = parsed_start
    elif is_create:
        errors["start_date"] = "start_date is required"

    if "deadline" in payload:
        parsed_deadline = _parse_iso_date(payload["deadline"], "deadline", errors)
        if parsed_deadline is not None:
            cleaned["deadline"] = parsed_deadline
    elif is_create:
        errors["deadline"] = "deadline is required"

    if "start_date" in cleaned and "deadline" in cleaned:
        if cleaned["deadline"] < cleaned["start_date"]:
            errors["deadline"] = "deadline must be on or after start_date"

    if "status" in payload:
        val = _validate_enum(payload["status"], GOAL_STATUSES, "status", errors)
        if val is not None:
            cleaned["status"] = val

    return cleaned, errors


def validate_goal_progress_payload(payload: dict) -> tuple[dict, dict[str, str]]:
    """Validate incremental progress update payload for POST /api/goals/{id}/progress."""
    cleaned: dict = {}
    errors: dict[str, str] = {}

    if "progress_increment" not in payload:
        errors["progress_increment"] = "progress_increment is required"
    else:
        inc = payload["progress_increment"]
        if isinstance(inc, bool) or not isinstance(inc, int) or inc == 0:
            errors["progress_increment"] = "progress_increment must be a non-zero integer"
        else:
            cleaned["progress_increment"] = inc

    if "notes" in payload:
        notes = _normalize_optional_str(payload["notes"])
        if notes is None:
            cleaned["notes"] = None
        elif not isinstance(notes, str) or len(notes) > 500:
            errors["notes"] = "notes must be a string up to 500 characters"
        else:
            cleaned["notes"] = notes

    return cleaned, errors


def validate_goal_query_params(args) -> tuple[dict, dict[str, str]]:
    """Validate pagination, filtering, and sorting query params for GET /api/goals."""
    params: dict = {}
    errors: dict[str, str] = {}

    _parse_pagination_and_sort(
        args, ("deadline", "created_at"), "deadline", params, errors
    )

    goal_type = args.get("goal_type")
    if goal_type is not None and goal_type.strip():
        valid_type = _validate_enum(goal_type, GOAL_TYPES, "goal_type", errors)
        if valid_type is not None:
            params["goal_type"] = valid_type

    status = args.get("status")
    if status is not None and status.strip():
        valid_status = _validate_enum(status, GOAL_STATUSES, "status", errors)
        if valid_status is not None:
            params["status"] = valid_status

    deadline = args.get("deadline")
    if deadline is not None and deadline.strip():
        parsed_dl = _parse_iso_date(deadline, "deadline", errors)
        if parsed_dl is not None:
            params["deadline"] = parsed_dl

    for date_field in ("start_date", "end_date"):
        raw_d = args.get(date_field)
        if raw_d is not None and raw_d.strip():
            parsed = _parse_iso_date(raw_d, date_field, errors)
            if parsed is not None:
                params[date_field] = parsed

    if "start_date" in params and "end_date" in params:
        if params["start_date"] > params["end_date"]:
            errors["start_date"] = "start_date must be on or before end_date"

    search = args.get("search")
    if search is not None and search.strip():
        params["search"] = search.strip()

    return params, errors


def validate_dsa_weekly_target_payload(
    payload: dict, is_create: bool
) -> tuple[dict, dict[str, str]]:
    """Validate create and update payloads for DSA weekly topic targets."""
    cleaned: dict = {}
    errors: dict[str, str] = {}

    if "topic" in payload:
        val = _validate_enum(payload["topic"], DSA_TOPICS, "topic", errors)
        if val is not None:
            cleaned["topic"] = val
    elif is_create:
        errors["topic"] = "topic is required"

    if "target_count" in payload:
        raw_count = payload["target_count"]
        if isinstance(raw_count, bool) or not isinstance(raw_count, int) or raw_count <= 0:
            errors["target_count"] = "target_count must be an integer greater than 0"
        elif raw_count > 1000:
            errors["target_count"] = "target_count must be 1000 or less"
        else:
            cleaned["target_count"] = raw_count
    elif is_create:
        errors["target_count"] = "target_count is required"

    for date_field in ("week_start_date", "week_end_date"):
        if date_field in payload:
            parsed = _parse_iso_date(payload[date_field], date_field, errors)
            if parsed is not None:
                cleaned[date_field] = parsed
        elif is_create:
            errors[date_field] = f"{date_field} is required"

    if "week_start_date" in cleaned and "week_end_date" in cleaned:
        span_days = (cleaned["week_end_date"] - cleaned["week_start_date"]).days
        if span_days <= 0:
            errors["week_end_date"] = "week_end_date must be after week_start_date"
        elif span_days > 7:
            errors["week_end_date"] = (
                "Target range must represent a valid single week (at most 7 days apart)"
            )

    return cleaned, errors


def validate_dsa_weekly_target_query_params(args) -> tuple[dict, dict[str, str]]:
    """Validate filtering query parameters for GET /api/dsa/weekly-targets."""
    params: dict = {}
    errors: dict[str, str] = {}

    topic = args.get("topic")
    if topic is not None and topic.strip():
        valid_topic = _validate_enum(topic, DSA_TOPICS, "topic", errors)
        if valid_topic is not None:
            params["topic"] = valid_topic

    for date_field in ("week_start_date", "week_end_date"):
        raw_d = args.get(date_field)
        if raw_d is not None and raw_d.strip():
            parsed = _parse_iso_date(raw_d, date_field, errors)
            if parsed is not None:
                params[date_field] = parsed

    if "week_start_date" in params and "week_end_date" in params:
        if params["week_end_date"] <= params["week_start_date"]:
            errors["week_end_date"] = "week_end_date must be after week_start_date"

    return params, errors


def validate_trends_query_params(args) -> tuple[dict, dict[str, str]]:
    """Validate query parameters for GET /api/analytics/trends."""
    params: dict = {}
    errors: dict[str, str] = {}

    period = (args.get("period") or "weekly").strip().lower()
    if period not in {"weekly", "monthly"}:
        errors["period"] = "period must be 'weekly' or 'monthly'"
    else:
        params["period"] = period

    raw_limit = args.get("limit", "8")
    try:
        limit = int(raw_limit)
        if limit < 1 or limit > 24:
            raise ValueError
        params["limit"] = limit
    except (TypeError, ValueError):
        errors["limit"] = "limit must be an integer between 1 and 24"

    return params, errors
