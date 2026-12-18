import pytest

from app import create_app


@pytest.fixture()
def client():
    app = create_app("testing")
    with app.test_client() as test_client:
        yield test_client


def test_health_endpoint(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.get_json() == {
        "success": True,
        "message": "Backend is running",
    }


def test_not_found_returns_standard_json(client):
    response = client.get("/api/non-existent-endpoint")
    assert response.status_code == 404
    body = response.get_json()
    assert body["success"] is False
    assert "message" in body
