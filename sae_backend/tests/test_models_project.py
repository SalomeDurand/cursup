from models.project import Project


def test_project_creation():
    """Création basique d'un projet."""
    project = Project(
        id=1,
        project_name="Projet Alpha",
        project_description="Description du projet Alpha",
    )

    assert project.id == 1
    assert project.project_name == "Projet Alpha"
    assert project.project_description == "Description du projet Alpha"


def test_project_without_id():
    """Un projet peut exister sans id (cas base de données)."""
    project = Project(
        id=None,
        project_name="Projet Beta",
        project_description="Description Beta",
    )

    assert project.id is None
    assert project.project_name == "Projet Beta"


def test_project_types():
    """Vérifie les types des champs."""
    project = Project(
        id=10,
        project_name="Projet Gamma",
        project_description="Description Gamma",
    )

    assert isinstance(project.id, int)
    assert isinstance(project.project_name, str)
    assert isinstance(project.project_description, str)


def test_project_equality():
    """Les dataclasses sont comparables automatiquement."""
    p1 = Project(
        id=1,
        project_name="Same Project",
        project_description="Same description",
    )

    p2 = Project(
        id=1,
        project_name="Same Project",
        project_description="Same description",
    )

    assert p1 == p2
