from datetime import date


def _register_user(client, username="proj_user", password="Password123"):
    resp = client.post(
        "/api/auth/register",
        json={"username": username, "password": password},
    )
    data = resp.get_json()["data"]
    return data["access_token"], data["user"]["student_id"]


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def _add_project(client, token: str, **overrides):
    payload = {
        "title": "Placement Tracker",
        "description": "Full-stack placement preparation analytics platform.",
        "technologies_used": ["React.js", "Flask", "MySQL"],
        "github_url": "https://github.com/student/placement-tracker",
        "deployment_url": "https://placement.example.com",
        "project_status": "In Progress",
        "start_date": "2026-10-01",
    }
    payload.update(overrides)
    return client.post("/api/projects", headers=_auth(token), json=payload)


def _add_skill(client, token: str, **overrides):
    payload = {
        "skill_name": "Python",
        "skill_category": "Programming Languages",
        "proficiency_level": "Advanced",
    }
    payload.update(overrides)
    return client.post("/api/skills", headers=_auth(token), json=payload)


def test_projects_and_skills_security_no_jwt_and_invalid_jwt(client):
    assert client.post("/api/projects", json={}).status_code == 401
    assert client.get("/api/projects").status_code == 401
    assert client.get("/api/projects/1").status_code == 401
    assert client.put("/api/projects/1", json={}).status_code == 401
    assert client.delete("/api/projects/1").status_code == 401

    assert client.post("/api/skills", json={}).status_code == 401
    assert client.get("/api/skills").status_code == 401
    assert client.put("/api/skills/1", json={}).status_code == 401
    assert client.delete("/api/skills/1").status_code == 401

    bad_hdr = {"Authorization": "Bearer not.a.valid.jwt"}
    assert client.get("/api/projects", headers=bad_hdr).status_code == 401
    assert client.get("/api/skills", headers=bad_hdr).status_code == 401


def test_project_crud_validation_and_linked_skills(client):
    token, student_id = _register_user(client, "proj_owner")

    skill_resp = _add_skill(client, token, skill_name="Flask", skill_category="Backend Development")
    assert skill_resp.status_code == 201
    skill_id = skill_resp.get_json()["data"]["skill_id"]

    # 1. Valid project with linked skill
    ok = _add_project(client, token, skill_ids=[skill_id])
    assert ok.status_code == 201
    data = ok.get_json()["data"]
    assert data["student_id"] == student_id
    assert data["technologies_used"] == ["React.js", "Flask", "MySQL"]
    assert len(data["linked_skills"]) == 1
    assert data["linked_skills"][0]["skill_name"] == "Flask"
    pid = data["project_id"]

    # 2. Missing required fields
    missing = client.post("/api/projects", headers=_auth(token), json={"title": "Incomplete"})
    assert missing.status_code == 400
    err = missing.get_json()["errors"]
    assert "description" in err and "technologies_used" in err and "start_date" in err

    # 3. Invalid URL
    bad_url = _add_project(client, token, github_url="ftp://invalid-scheme.org/repo")
    assert bad_url.status_code == 400
    assert "github_url" in bad_url.get_json()["errors"]

    # 4. Invalid status
    bad_status = _add_project(client, token, project_status="Archived")
    assert bad_status.status_code == 400
    assert "project_status" in bad_status.get_json()["errors"]

    # 6. View individual project
    single = client.get(f"/api/projects/{pid}", headers=_auth(token))
    assert single.status_code == 200
    assert single.get_json()["data"]["project_id"] == pid

    # 7. Update project (including invalid completion_date check)
    bad_dates = client.put(
        f"/api/projects/{pid}",
        headers=_auth(token),
        json={"completion_date": "2026-01-01"},
    )
    assert bad_dates.status_code == 400

    upd = client.put(
        f"/api/projects/{pid}",
        headers=_auth(token),
        json={
            "project_status": "Completed",
            "completion_date": date.today().isoformat(),
            "technologies_used": ["React.js", "Flask", "MySQL", "Docker"],
        },
    )
    assert upd.status_code == 200
    assert upd.get_json()["data"]["project_status"] == "Completed"
    assert "Docker" in upd.get_json()["data"]["technologies_used"]

    # 8. Delete project
    deleted = client.delete(f"/api/projects/{pid}", headers=_auth(token))
    assert deleted.status_code == 200
    assert client.get(f"/api/projects/{pid}", headers=_auth(token)).status_code == 404


def test_project_list_filter_search_sort_and_pagination(client):
    token, _ = _register_user(client, "proj_filter")

    samples = [
        {
            "title": "AI Resume Analyzer",
            "technologies_used": ["Python", "FastAPI"],
            "project_status": "Completed",
            "start_date": "2026-08-01",
            "completion_date": "2026-09-01",
        },
        {
            "title": "E-Commerce Storefront",
            "technologies_used": ["React.js", "Node.js"],
            "project_status": "In Progress",
            "start_date": "2026-10-01",
        },
        {
            "title": "Distributed Task Queue",
            "technologies_used": ["Python", "Redis"],
            "project_status": "Planned",
            "start_date": "2026-11-01",
        },
        {
            "title": "Portfolio Builder",
            "technologies_used": ["TypeScript", "Next.js"],
            "project_status": "Completed",
            "start_date": "2026-12-01",
        },
    ]
    for item in samples:
        assert _add_project(client, token, **item).status_code == 201

    # 5. View all
    all_resp = client.get("/api/projects", headers=_auth(token))
    assert all_resp.status_code == 200
    assert all_resp.get_json()["meta"]["total_items"] == 4
    # Default sort start_date desc -> Portfolio Builder first
    assert all_resp.get_json()["data"][0]["title"] == "Portfolio Builder"

    # 9. Filter by status
    comp = client.get("/api/projects?project_status=Completed", headers=_auth(token))
    assert comp.status_code == 200
    assert comp.get_json()["meta"]["total_items"] == 2

    # 10a. Search by title
    by_title = client.get("/api/projects?search=Queue", headers=_auth(token))
    assert by_title.status_code == 200
    assert [p["title"] for p in by_title.get_json()["data"]] == ["Distributed Task Queue"]

    # 10b. Search by technology
    by_tech = client.get("/api/projects?search=Redis", headers=_auth(token))
    assert by_tech.status_code == 200
    assert [p["title"] for p in by_tech.get_json()["data"]] == ["Distributed Task Queue"]

    # 11. Pagination
    p1 = client.get("/api/projects?page=1&per_page=2", headers=_auth(token))
    p2 = client.get("/api/projects?page=2&per_page=2", headers=_auth(token))
    assert len(p1.get_json()["data"]) == 2
    assert len(p2.get_json()["data"]) == 2
    assert p1.get_json()["meta"]["total_pages"] == 2
    assert p1.get_json()["meta"]["has_next"] is True
    assert p2.get_json()["meta"]["has_prev"] is True


def test_skills_crud_validation_filters_and_duplicates(client):
    token, student_id = _register_user(client, "skills_owner")

    # 1. Valid skill
    s1 = _add_skill(client, token, skill_name="Python", skill_category="Programming Languages", proficiency_level="Advanced")
    assert s1.status_code == 201
    assert s1.get_json()["data"]["student_id"] == student_id
    sid1 = s1.get_json()["data"]["skill_id"]

    # 10. Duplicate skill (case-insensitive) -> 409
    dup = _add_skill(client, token, skill_name="python")
    assert dup.status_code == 409

    # 2. Missing fields -> 400
    missing = client.post("/api/skills", headers=_auth(token), json={"skill_name": "Go"})
    assert missing.status_code == 400
    assert "skill_category" in missing.get_json()["errors"]
    assert "proficiency_level" in missing.get_json()["errors"]

    # 3. Invalid category -> 400
    bad_cat = _add_skill(client, token, skill_name="Docker", skill_category="InvalidCategory")
    assert bad_cat.status_code == 400
    assert "skill_category" in bad_cat.get_json()["errors"]

    # 4. Invalid proficiency -> 400
    bad_prof = _add_skill(client, token, skill_name="Docker", skill_category="Tools and Platforms", proficiency_level="Master")
    assert bad_prof.status_code == 400
    assert "proficiency_level" in bad_prof.get_json()["errors"]

    # Add additional skills
    assert _add_skill(client, token, skill_name="React.js", skill_category="Frontend Development", proficiency_level="Intermediate").status_code == 201
    assert _add_skill(client, token, skill_name="MySQL", skill_category="Database", proficiency_level="Intermediate").status_code == 201

    # 5. View all skills
    all_skills = client.get("/api/skills", headers=_auth(token))
    assert all_skills.status_code == 200
    assert len(all_skills.get_json()["data"]) == 3

    # 8. Filter by category
    cat = client.get("/api/skills?skill_category=Database", headers=_auth(token))
    assert cat.status_code == 200
    assert [s["skill_name"] for s in cat.get_json()["data"]] == ["MySQL"]

    # 9. Filter by proficiency
    prof = client.get("/api/skills?proficiency_level=Intermediate", headers=_auth(token))
    assert prof.status_code == 200
    assert len(prof.get_json()["data"]) == 2

    # 6. Update skill
    upd = client.put(
        f"/api/skills/{sid1}",
        headers=_auth(token),
        json={"proficiency_level": "Expert"},
    )
    assert upd.status_code == 200
    assert upd.get_json()["data"]["proficiency_level"] == "Expert"

    # 7. Delete skill
    deleted = client.delete(f"/api/skills/{sid1}", headers=_auth(token))
    assert deleted.status_code == 200
    remaining = client.get("/api/skills", headers=_auth(token)).get_json()["data"]
    assert len(remaining) == 2


def test_cross_student_isolation_for_projects_and_skills(client):
    tok_a, id_a = _register_user(client, "alice_ps")
    tok_b, id_b = _register_user(client, "bob_ps")

    proj_a = _add_project(client, tok_a, student_id=id_b).get_json()["data"]
    assert proj_a["student_id"] == id_a
    pid_a = proj_a["project_id"]

    skill_a = _add_skill(client, tok_a, student_id=id_b).get_json()["data"]
    assert skill_a["student_id"] == id_a
    sid_a = skill_a["skill_id"]

    # Student B cannot view, modify, or delete Student A's project
    assert client.get(f"/api/projects/{pid_a}", headers=_auth(tok_b)).status_code == 404
    assert (
        client.put(f"/api/projects/{pid_a}", headers=_auth(tok_b), json={"title": "Hijacked"})
        .status_code
        == 404
    )
    assert client.delete(f"/api/projects/{pid_a}", headers=_auth(tok_b)).status_code == 404

    # Student B cannot modify or delete Student A's skill
    assert (
        client.put(f"/api/skills/{sid_a}", headers=_auth(tok_b), json={"proficiency_level": "Beginner"})
        .status_code
        == 404
    )
    assert client.delete(f"/api/skills/{sid_a}", headers=_auth(tok_b)).status_code == 404
