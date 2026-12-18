import math

from sqlalchemy import or_

from app.extensions import db
from app.models.project import Project
from app.models.technical_skill import TechnicalSkill
from app.services.auth_service import ServiceError
from app.services.dsa_service import _ensure_active_student


def _get_owned_project(student_id: int, project_id: int) -> Project:
    project = Project.query.filter_by(
        project_id=project_id, student_id=student_id
    ).first()
    if project is None:
        raise ServiceError("Project not found", status_code=404)
    return project


def _resolve_owned_skills(student_id: int, skill_ids: list[int]) -> list[TechnicalSkill]:
    if not skill_ids:
        return []
    skills = TechnicalSkill.query.filter(
        TechnicalSkill.student_id == student_id,
        TechnicalSkill.skill_id.in_(skill_ids),
    ).all()
    if len(skills) != len(skill_ids):
        raise ServiceError(
            "One or more skill_ids do not exist for the authenticated student",
            status_code=400,
            errors={"skill_ids": "Invalid or unauthorized skill_ids"},
        )
    skill_map = {int(s.skill_id): s for s in skills}
    return [skill_map[sid] for sid in skill_ids]


def create_project(student_id: int, cleaned_data: dict) -> dict:
    """Create a project owned by the authenticated student."""
    _ensure_active_student(student_id)
    data = dict(cleaned_data)
    skill_ids = data.pop("skill_ids", [])

    project = Project(student_id=student_id, **data)
    if skill_ids:
        project.skills = _resolve_owned_skills(student_id, skill_ids)

    db.session.add(project)
    db.session.commit()
    return project.to_dict()


def list_projects(student_id: int, params: dict) -> tuple[list[dict], dict]:
    """List, filter, search, sort, and paginate projects for the authenticated student."""
    _ensure_active_student(student_id)

    query = Project.query.filter(Project.student_id == student_id)

    if "project_status" in params:
        query = query.filter(Project.project_status == params["project_status"])

    if "search" in params:
        term = f"%{params['search']}%"
        query = query.filter(
            or_(
                Project.title.ilike(term),
                db.cast(Project.technologies_used, db.String).ilike(term),
            )
        )

    sort_col = (
        Project.created_at if params["sort_by"] == "created_at" else Project.start_date
    )
    ordered_col = sort_col.asc() if params["sort_order"] == "asc" else sort_col.desc()
    tiebreaker = (
        Project.project_id.asc()
        if params["sort_order"] == "asc"
        else Project.project_id.desc()
    )
    query = query.order_by(ordered_col, tiebreaker)

    page = params["page"]
    per_page = params["per_page"]
    total_items = query.count()
    total_pages = math.ceil(total_items / per_page) if total_items > 0 else 0

    rows = query.offset((page - 1) * per_page).limit(per_page).all()
    meta = {
        "page": page,
        "per_page": per_page,
        "total_items": total_items,
        "total_pages": total_pages,
        "has_next": page < total_pages,
        "has_prev": page > 1 and total_pages > 0,
    }
    return [row.to_dict() for row in rows], meta


def get_project(student_id: int, project_id: int) -> dict:
    """Retrieve a single project owned by the authenticated student."""
    _ensure_active_student(student_id)
    project = _get_owned_project(student_id, project_id)
    return project.to_dict()


def update_project(student_id: int, project_id: int, cleaned_data: dict) -> dict:
    """Update a project owned by the authenticated student."""
    _ensure_active_student(student_id)
    project = _get_owned_project(student_id, project_id)

    if not cleaned_data:
        raise ServiceError("At least one valid field must be provided", status_code=400)

    data = dict(cleaned_data)
    effective_start = data.get("start_date", project.start_date)
    effective_completion = (
        data["completion_date"] if "completion_date" in data else project.completion_date
    )
    if effective_completion is not None and effective_completion < effective_start:
        raise ServiceError(
            "Validation failed",
            status_code=400,
            errors={"completion_date": "completion_date must be on or after start_date"},
        )

    if "skill_ids" in data:
        skill_ids = data.pop("skill_ids")
        project.skills = _resolve_owned_skills(student_id, skill_ids)

    for key, value in data.items():
        setattr(project, key, value)

    db.session.commit()
    return project.to_dict()


def delete_project(student_id: int, project_id: int) -> None:
    """Delete a project owned by the authenticated student."""
    _ensure_active_student(student_id)
    project = _get_owned_project(student_id, project_id)
    db.session.delete(project)
    db.session.commit()
