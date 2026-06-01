def test_get_experiences_empty(client, admin_user_token):
    headers = {"Authorization": f"Bearer {admin_user_token}"}
    response = client.get("/experiences/get_experiences", headers=headers)
    assert response.status_code == 200
    assert response.json() == []


def test_add_experience(client, admin_user_token):
    headers = {"Authorization": f"Bearer {admin_user_token}"}
    payload = {
        "company_name": "Google",
        "job_title": "Développeur",
        "start_date": "2023-01-01",
        "end_date": "2024-01-01",
        "description": "Développement web",
        "skills_details": "Python, FastAPI",
        "improvement": "Beaucoup appris",
    }
    response = client.post("/experiences/add_experience", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["message"] == "Experience added with success"


def test_add_and_get_experience(client, admin_user_token):
    headers = {"Authorization": f"Bearer {admin_user_token}"}
    payload = {
        "company_name": "Amazon",
        "job_title": "DevOps",
        "start_date": "2022-01-01",
        "end_date": "2023-01-01",
        "description": "CI/CD",
        "skills_details": "Docker, Kubernetes",
        "improvement": "Bonne expérience",
    }
    client.post("/experiences/add_experience", json=payload, headers=headers)

    response = client.get("/experiences/get_experiences", headers=headers)
    assert response.status_code == 200
    experiences = response.json()
    assert len(experiences) == 1
    assert experiences[0]["company_name"] == "Amazon"


def test_delete_experience(client, admin_user_token):
    headers = {"Authorization": f"Bearer {admin_user_token}"}
    payload = {
        "company_name": "Microsoft",
        "job_title": "Ingénieur",
        "start_date": "2021-01-01",
        "end_date": "2022-01-01",
        "description": "Cloud",
        "skills_details": "Azure",
        "improvement": "Très enrichissant",
    }
    client.post("/experiences/add_experience", json=payload, headers=headers)
    experiences = client.get("/experiences/get_experiences", headers=headers).json()
    exp_id = experiences[0]["id"]

    response = client.delete(f"/experiences/{exp_id}", headers=headers)
    assert response.status_code == 200
    assert response.json()["message"] == f"Experience {exp_id} deleted successfully"


def test_delete_experience_not_found(client, admin_user_token):
    headers = {"Authorization": f"Bearer {admin_user_token}"}
    response = client.delete("/experiences/99999", headers=headers)
    assert response.status_code == 404
