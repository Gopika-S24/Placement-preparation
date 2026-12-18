import pytest

from app import create_app
from app.extensions import db


@pytest.fixture()
def app(tmp_path):
    """Create a fresh Flask app instance with isolated DB and upload folder."""
    flask_app = create_app("testing")
    resume_dir = tmp_path / "uploads" / "resumes"
    resume_dir.mkdir(parents=True, exist_ok=True)
    flask_app.config["UPLOAD_FOLDER"] = str(tmp_path / "uploads")
    flask_app.config["RESUME_UPLOAD_FOLDER"] = str(resume_dir)
    flask_app.config["MAX_CONTENT_LENGTH"] = 512 * 1024  # 512 KB for fast 413 testing

    with flask_app.app_context():
        db.create_all()
        yield flask_app
        db.session.remove()
        db.drop_all()


@pytest.fixture()
def client(app):
    """Return a Flask test client."""
    return app.test_client()
