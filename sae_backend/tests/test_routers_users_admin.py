# --- /users/get_all_users (route publique) ---


class TestGetAllUsersPublic:
    def test_returns_list(self, client):
        response = client.get("/api/users/get_all_users")
        assert response.status_code == 200
        assert isinstance(response.json(), list)

    def test_contains_seeded_user(self, client):
        response = client.get("/api/users/get_all_users")
        emails = [u["email"] for u in response.json()]
        assert "admin@example.com" in emails


# --- GET /users/ (admin only) ---


class TestGetAllUsersAdmin:
    def test_admin_can_access(self, client, admin_user_token):
        response = client.get(
            "/api/users/",
            headers={"Authorization": f"Bearer {admin_user_token}"},
        )
        assert response.status_code == 200
        assert isinstance(response.json(), list)

    def test_no_token_is_rejected(self, client):
        response = client.get("/api/users/")
        assert response.status_code in (401, 403)

    def test_non_admin_is_rejected(self, client, normal_user_token):
        response = client.get(
            "/api/users/",
            headers={"Authorization": f"Bearer {normal_user_token}"},
        )
        assert response.status_code == 403


# --- GET /users/me ---


class TestGetMe:
    def test_me_returns_user_info(self, client, admin_user_token):
        response = client.get(
            "/api/users/me",
            headers={"Authorization": f"Bearer {admin_user_token}"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == "admin@example.com"
        assert "full_name" in data
        assert "roles" in data

    def test_me_no_token_is_rejected(self, client):
        response = client.get("/api/users/me")
        assert response.status_code in (401, 403)

    def test_me_unknown_user_returns_404(self, client, normal_user_token):
        # normal_user_token est pour john@example.com qui n'est pas en base
        response = client.get(
            "/api/users/me",
            headers={"Authorization": f"Bearer {normal_user_token}"},
        )
        assert response.status_code == 404


# --- GET /admin/status ---


class TestAdminStatus:
    def test_admin_gets_status(self, client, admin_user_token):
        response = client.get(
            "/admin/status",
            headers={"Authorization": f"Bearer {admin_user_token}"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "OK"
        assert data["user_email"] == "admin@example.com"
        assert "message" in data

    def test_no_token_is_rejected(self, client):
        response = client.get("/admin/status")
        assert response.status_code in (401, 403)

    def test_non_admin_is_rejected(self, client, normal_user_token):
        response = client.get(
            "/admin/status",
            headers={"Authorization": f"Bearer {normal_user_token}"},
        )
        assert response.status_code == 403


# --- GET / et /health (routes de base) ---


class TestBaseRoutes:
    def test_root(self, client):
        response = client.get("/")
        assert response.status_code == 200
        assert response.json() == {"message": "Welcome to FastAPI Project"}

    def test_health(self, client):
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json() == {"status": "ok"}
