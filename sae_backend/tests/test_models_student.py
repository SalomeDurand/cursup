from models.student import Student


def test_student_creation():
    """Création basique d'un étudiant."""
    student = Student(
        id=1,
        student_number="2024001",
        last_name="Dupont",
        first_name="Alice",
        email="alice@test.com",
        password="securepwd",
        roles=["student"],
    )

    assert student.id == 1
    assert student.student_number == "2024001"
    assert student.last_name == "Dupont"
    assert student.first_name == "Alice"
    assert student.email == "alice@test.com"
    assert student.password == "securepwd"
    assert student.roles == ["student"]


def test_student_without_id():
    """Un étudiant peut exister sans id (cas base de données)."""
    student = Student(
        id=None,
        student_number="2024002",
        last_name="Martin",
        first_name="Bob",
        email="bob@test.com",
        password="pwd",
        roles=["student", "delegate"],
    )

    assert student.id is None
    assert student.student_number == "2024002"
    assert student.roles == ["student", "delegate"]


def test_student_types():
    """Vérifie les types des champs."""
    student = Student(
        id=10,
        student_number="2024999",
        last_name="Test",
        first_name="User",
        email="test@test.com",
        password="pwd",
        roles=["admin"],
    )

    assert isinstance(student.id, int)
    assert isinstance(student.student_number, str)
    assert isinstance(student.last_name, str)
    assert isinstance(student.first_name, str)
    assert isinstance(student.email, str)
    assert isinstance(student.password, str)
    assert isinstance(student.roles, list)


def test_student_equality():
    """Les dataclasses sont comparables automatiquement."""
    s1 = Student(
        id=1,
        student_number="2024001",
        last_name="Dupont",
        first_name="Alice",
        email="alice@test.com",
        password="pwd",
        roles=["student"],
    )

    s2 = Student(
        id=1,
        student_number="2024001",
        last_name="Dupont",
        first_name="Alice",
        email="alice@test.com",
        password="pwd",
        roles=["student"],
    )

    assert s1 == s2
