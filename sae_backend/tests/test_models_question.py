from models.question import Question


def test_question_creation():
    """Création basique d'une question."""
    question = Question(
        id=1,
        question_type="MCQ",
        question_content="What is Python?",
    )

    assert question.id == 1
    assert question.question_type == "MCQ"
    assert question.question_content == "What is Python?"


def test_question_without_id():
    """Une question peut exister sans id (cas base de données)."""
    question = Question(
        id=None,
        question_type="TEXT",
        question_content="Explain SQLAlchemy",
    )

    assert question.id is None
    assert question.question_type == "TEXT"
    assert question.question_content == "Explain SQLAlchemy"


def test_question_types():
    """Vérifie les types des champs."""
    question = Question(
        id=10,
        question_type="MCQ",
        question_content="Test content",
    )

    assert isinstance(question.id, int)
    assert isinstance(question.question_type, str)
    assert isinstance(question.question_content, str)


def test_question_equality():
    """Les dataclasses sont comparables automatiquement."""
    q1 = Question(
        id=1,
        question_type="MCQ",
        question_content="Same question",
    )

    q2 = Question(
        id=1,
        question_type="MCQ",
        question_content="Same question",
    )

    assert q1 == q2
