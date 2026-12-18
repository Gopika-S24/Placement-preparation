import io
import os


def _register_and_get_token(client, username="student_one", password="Password123"):
    resp = client.post(
        "/api/auth/register",
        json={"username": username, "password": password},
    )
    return resp


def _auth_header(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def _sample_profile_payload(email="student1@example.com", **overrides):
    payload = {
        "full_name": "Aarav Mehta",
        "email": email,
        "phone": "+91-9876543210",
        "college_name": "National Institute of Technology",
        "degree": "B.Tech",
        "branch": "CSE",
        "graduation_year": 2027,
        "cgpa": 8.75,
        "target_role": "Software Engineer",
        "preferred_language": "Python",
        "leetcode_username": "aarav_lc",
        "github_url": "https://github.com/aarav",
    }
    payload.update(overrides)
    return payload


def test_register_success(client):
    resp = _register_and_get_token(client, "rahul_dev", "SecurePass1")
    assert resp.status_code == 201
    body = resp.get_json()
    assert body["success"] is True
    assert body["data"]["token_type"] == "Bearer"
    assert "access_token" in body["data"]
    assert body["data"]["user"]["username"] == "rahul_dev"
    assert body["data"]["user"]["is_profile_completed"] is False
    assert "password_hash" not in body["data"]["user"]


def test_register_duplicate_username(client):
    _register_and_get_token(client, "rahul_dev", "SecurePass1")
    resp = _register_and_get_token(client, "Rahul_Dev", "AnotherPass1")
    assert resp.status_code == 409
    body = resp.get_json()
    assert body["success"] is False
    assert "username" in body["errors"]


def test_register_missing_and_invalid_fields(client):
    resp = client.post("/api/auth/register", json={"username": "ab"})
    assert resp.status_code == 400
    body = resp.get_json()
    assert body["success"] is False
    assert "username" in body["errors"]
    assert "password" in body["errors"]


def test_login_success_and_incorrect_password(client):
    _register_and_get_token(client, "neha_k", "StrongPass9")

    bad_resp = client.post(
        "/api/auth/login",
        json={"username": "neha_k", "password": "WrongPassword9"},
    )
    assert bad_resp.status_code == 401
    assert bad_resp.get_json()["success"] is False

    ok_resp = client.post(
        "/api/auth/login",
        json={"username": "neha_k", "password": "StrongPass9"},
    )
    assert ok_resp.status_code == 200
    ok_body = ok_resp.get_json()
    assert ok_body["success"] is True
    assert "access_token" in ok_body["data"]
    assert ok_body["data"]["user"]["username"] == "neha_k"
    assert "password_hash" not in ok_body["data"]["user"]


def test_protected_routes_require_valid_token_and_logout_revokes(client):
    no_tok = client.get("/api/auth/me")
    assert no_tok.status_code == 401
    assert client.get("/api/profile").status_code == 401

    reg = _register_and_get_token(client, "kiran_p", "PassWord99")
    token = reg.get_json()["data"]["access_token"]

    me_ok = client.get("/api/auth/me", headers=_auth_header(token))
    assert me_ok.status_code == 200
    assert me_ok.get_json()["data"]["username"] == "kiran_p"

    logout_resp = client.post("/api/auth/logout", headers=_auth_header(token))
    assert logout_resp.status_code == 200
    assert logout_resp.get_json()["success"] is True

    me_revoked = client.get("/api/auth/me", headers=_auth_header(token))
    assert me_revoked.status_code == 401


def test_profile_setup_and_editing(client):
    reg = _register_and_get_token(client, "ananya_s", "MyPass1234")
    token = reg.get_json()["data"]["access_token"]

    # Before setup -> 404
    assert client.get("/api/profile", headers=_auth_header(token)).status_code == 404

    # Invalid CGPA -> 400
    bad_setup = client.post(
        "/api/profile/setup",
        headers=_auth_header(token),
        json=_sample_profile_payload(cgpa=12.5),
    )
    assert bad_setup.status_code == 400
    assert "cgpa" in bad_setup.get_json()["errors"]

    # Valid setup -> 201
    setup_resp = client.post(
        "/api/profile/setup",
        headers=_auth_header(token),
        json=_sample_profile_payload(email="ananya@example.com"),
    )
    assert setup_resp.status_code == 201
    setup_data = setup_resp.get_json()["data"]
    assert setup_data["is_profile_completed"] is True
    assert setup_data["full_name"] == "Aarav Mehta"
    assert setup_data["cgpa"] == 8.75

    # Duplicate setup -> 409
    dup_setup = client.post(
        "/api/profile/setup",
        headers=_auth_header(token),
        json=_sample_profile_payload(email="ananya2@example.com"),
    )
    assert dup_setup.status_code == 409

    # Edit profile -> 200
    edit_resp = client.put(
        "/api/profile",
        headers=_auth_header(token),
        json={
            "full_name": "Ananya Sharma",
            "cgpa": 9.1,
            "leetcode_username": "ananya_lc",
        },
    )
    assert edit_resp.status_code == 200
    edit_data = edit_resp.get_json()["data"]
    assert edit_data["full_name"] == "Ananya Sharma"
    assert edit_data["cgpa"] == 9.1
    assert edit_data["leetcode_username"] == "ananya_lc"


def test_resume_upload_valid_invalid_traversal_and_size(app, client):
    reg = _register_and_get_token(client, "vikram_r", "PassWord77")
    token = reg.get_json()["data"]["access_token"]

    client.post(
        "/api/profile/setup",
        headers=_auth_header(token),
        json=_sample_profile_payload(email="vikram@example.com"),
    )

    # Missing file -> 400
    assert (
        client.post("/api/profile/resume", headers=_auth_header(token)).status_code
        == 400
    )

    # Disallowed extension -> 400
    bad_ext = client.post(
        "/api/profile/resume",
        headers=_auth_header(token),
        data={"resume": (io.BytesIO(b"print('evil')"), "payload.py")},
        content_type="multipart/form-data",
    )
    assert bad_ext.status_code == 400

    # Spoofed extension with invalid content -> 400
    spoofed = client.post(
        "/api/profile/resume",
        headers=_auth_header(token),
        data={"resume": (io.BytesIO(b"#!/bin/sh\nrm -rf /"), "shell.pdf")},
        content_type="multipart/form-data",
    )
    assert spoofed.status_code == 400

    # Oversized PDF -> 413
    oversized = client.post(
        "/api/profile/resume",
        headers=_auth_header(token),
        data={"resume": (io.BytesIO(b"%PDF-1.4\n" + b"A" * (600 * 1024)), "big.pdf")},
        content_type="multipart/form-data",
    )
    assert oversized.status_code == 413

    # Valid PDF with path traversal attempt in filename -> sanitized & stored safely
    pdf_bytes = b"%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF"
    ok_upload = client.post(
        "/api/profile/resume",
        headers=_auth_header(token),
        data={"resume": (io.BytesIO(pdf_bytes), "../../my_resume.pdf")},
        content_type="multipart/form-data",
    )
    assert ok_upload.status_code == 200
    upload_data = ok_upload.get_json()["data"]
    assert upload_data["resume_filename"] == "my_resume.pdf"
    assert upload_data["resume_mime_type"] == "application/pdf"
    assert upload_data["resume_size_bytes"] == len(pdf_bytes)

    stored_files = os.listdir(app.config["RESUME_UPLOAD_FOLDER"])
    assert len(stored_files) == 1
    assert stored_files[0].startswith("student_1_")

    # Download resume -> 200
    dl = client.get("/api/profile/resume", headers=_auth_header(token))
    assert dl.status_code == 200
    assert dl.data == pdf_bytes


def test_student_cannot_access_or_spoof_another_students_profile(client):
    reg_a = _register_and_get_token(client, "alice_01", "AlicePass1")
    token_a = reg_a.get_json()["data"]["access_token"]
    student_a_id = reg_a.get_json()["data"]["user"]["student_id"]

    reg_b = _register_and_get_token(client, "bob_02", "BobPass12")
    token_b = reg_b.get_json()["data"]["access_token"]
    student_b_id = reg_b.get_json()["data"]["user"]["student_id"]

    # Student A creates profile
    client.post(
        "/api/profile/setup",
        headers=_auth_header(token_a),
        json=_sample_profile_payload(email="alice@example.com", full_name="Alice One"),
    )

    # Student B has no profile yet; must not see Alice's profile
    assert client.get("/api/profile", headers=_auth_header(token_b)).status_code == 404

    # Student B tries to pass student_a_id in body when setting up/editing profile
    spoof_resp = client.post(
        "/api/profile/setup",
        headers=_auth_header(token_b),
        json=_sample_profile_payload(
            email="bob@example.com",
            full_name="Bob Two",
            student_id=student_a_id,
        ),
    )
    assert spoof_resp.status_code == 201
    assert spoof_resp.get_json()["data"]["student_id"] == student_b_id

    # Alice's profile remains unchanged
    alice_prof = client.get("/api/profile", headers=_auth_header(token_a))
    assert alice_prof.status_code == 200
    assert alice_prof.get_json()["data"]["full_name"] == "Alice One"
