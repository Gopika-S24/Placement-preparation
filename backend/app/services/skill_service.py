from sqlalchemy import func

from app.extensions import db
from app.models.technical_skill import TechnicalSkill
from app.services.auth_service import ServiceError
from app.services.dsa_service import _ensure_active_student


def _get_owned_skill(student_id: int, skill_id: int) -> TechnicalSkill:
    skill = TechnicalSkill.query.filter_by(
        skill_id=skill_id, student_id=student_id
    ).first()
    if skill is None:
        raise ServiceError("Skill not found", status_code=404)
    return skill


def _check_duplicate_skill(
    student_id: int, skill_name: str, exclude_skill_id: int | None = None
) -> None:
    query = TechnicalSkill.query.filter(
        TechnicalSkill.student_id == student_id,
        func.lower(TechnicalSkill.skill_name) == skill_name.lower(),
    )
    if exclude_skill_id is not None:
        query = query.filter(TechnicalSkill.skill_id != exclude_skill_id)
    if query.first() is not None:
        raise ServiceError(
            "Skill already exists for this student",
            status_code=409,
            errors={"skill_name": "This skill has already been added"},
        )


def create_skill(student_id: int, cleaned_data: dict) -> dict:
    """Add a new technical skill for the authenticated student."""
    _ensure_active_student(student_id)
    _check_duplicate_skill(student_id, cleaned_data["skill_name"])

    skill = TechnicalSkill(student_id=student_id, **cleaned_data)
    db.session.add(skill)
    db.session.commit()
    return skill.to_dict()


def list_skills(student_id: int, params: dict) -> list[dict]:
    """List and filter technical skills for the authenticated student."""
    _ensure_active_student(student_id)

    query = TechnicalSkill.query.filter(TechnicalSkill.student_id == student_id)
    if "skill_category" in params:
        query = query.filter(TechnicalSkill.skill_category == params["skill_category"])
    if "proficiency_level" in params:
        query = query.filter(
            TechnicalSkill.proficiency_level == params["proficiency_level"]
        )
    if "search" in params:
        query = query.filter(
            TechnicalSkill.skill_name.ilike(f"%{params['search']}%")
        )

    rows = query.order_by(
        TechnicalSkill.skill_category.asc(), TechnicalSkill.skill_name.asc()
    ).all()
    return [row.to_dict() for row in rows]


def update_skill(student_id: int, skill_id: int, cleaned_data: dict) -> dict:
    """Update a technical skill owned by the authenticated student."""
    _ensure_active_student(student_id)
    skill = _get_owned_skill(student_id, skill_id)

    if not cleaned_data:
        raise ServiceError("At least one valid field must be provided", status_code=400)

    if "skill_name" in cleaned_data:
        _check_duplicate_skill(
            student_id, cleaned_data["skill_name"], exclude_skill_id=skill.skill_id
        )

    for key, value in cleaned_data.items():
        setattr(skill, key, value)

    db.session.commit()
    return skill.to_dict()


def delete_skill(student_id: int, skill_id: int) -> None:
    """Delete a technical skill owned by the authenticated student."""
    _ensure_active_student(student_id)
    skill = _get_owned_skill(student_id, skill_id)
    db.session.delete(skill)
    db.session.commit()
