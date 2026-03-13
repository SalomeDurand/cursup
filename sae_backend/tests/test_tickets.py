def test_get_tickets_empty(client):
    response = client.get("/tickets")
    assert response.status_code == 200
    assert response.json() == []


def test_create_ticket(client):
    payload = {
        "objet": "Test ticket",
        "demandeur": "Jean Test",
        "status": "En attente",
        "priorite": "Normale",
        "assigne": "Non assigné",
        "description": "Ceci est un test",
    }
    response = client.post("/tickets", json=payload)
    assert response.status_code == 200
    assert response.json()["message"] == "Ticket ajouté avec succès"


def test_get_ticket_not_found(client):
    response = client.get("/tickets/99999")
    assert response.status_code == 404


def test_create_and_get_ticket(client):
    payload = {
        "objet": "Mon ticket",
        "demandeur": "Dupont Jean",
        "status": "En attente",
        "priorite": "Normale",
        "assigne": "Non assigné",
        "description": "Test",
    }
    client.post("/tickets", json=payload)

    response = client.get("/tickets")
    assert response.status_code == 200
    tickets = response.json()
    assert len(tickets) == 1
    assert tickets[0]["objet"] == "Mon ticket"


def test_delete_ticket(client):
    payload = {
        "objet": "A supprimer",
        "demandeur": "Test",
        "status": "En attente",
        "priorite": "Normale",
        "assigne": "Non assigné",
        "description": "",
    }
    client.post("/tickets", json=payload)
    tickets = client.get("/tickets").json()
    ticket_id = tickets[0]["id"]

    response = client.delete(f"/tickets/{ticket_id}")
    assert response.status_code == 200
    assert response.json()["message"] == f"Ticket {ticket_id} supprimé avec succès"
