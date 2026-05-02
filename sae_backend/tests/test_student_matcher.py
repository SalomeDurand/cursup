"""
Test suite for student matching strategy (normalization + fuzzy matching)
"""

from utils.student_matcher import normalize_name


def test_normalize_name_lowercase():
    """Test that normalize_name converts to lowercase"""
    assert normalize_name("Dupont") == "dupont"
    assert normalize_name("ALICE") == "alice"
    assert normalize_name("MaRtIn") == "martin"


def test_normalize_name_accents():
    """Test that normalize_name removes accents"""
    assert normalize_name("François") == "francois"
    assert normalize_name("José") == "jose"
    assert normalize_name("Côté") == "cote"
    assert normalize_name("Dupönt") == "dupont"


def test_normalize_name_whitespace():
    """Test that normalize_name trims whitespace"""
    assert normalize_name("  Alice  ") == "alice"
    assert normalize_name("\t Bob \n") == "bob"
    assert normalize_name("Clara ") == "clara"


def test_normalize_name_combined():
    """Test normalization with multiple transformations"""
    assert normalize_name("  JOSÉ François  ") == "jose francois"
    assert normalize_name("Côté-Dupönt") == "cote-dupont"
    assert normalize_name("D'Árcy") == "d'arcy"


def test_matching_scenario_1():
    """Test matching scenario 1: Grades API format"""
    api_last = normalize_name("Dupont")
    api_first = normalize_name("Alice")

    db_last = normalize_name("Dupont")
    db_first = normalize_name("Alice")

    assert api_last == db_last
    assert api_first == db_first
    print("Matching scenario 1 (Grades API) works!")


def test_matching_scenario_2():
    """Test matching scenario 2: Internships API format"""
    api_last = normalize_name("martin")
    api_first = normalize_name("bob")

    db_last = normalize_name("Martin")
    db_first = normalize_name("Bob")

    assert api_last == db_last
    assert api_first == db_first
    print("Matching scenario 2 (Internships API) works!")


def test_matching_scenario_3():
    """Test matching scenario 3: Student list API format with accents"""
    api_last = normalize_name("Bërnard")
    api_first = normalize_name("CLARA")

    db_last = normalize_name("Bernard")
    db_first = normalize_name("Clara")

    assert api_last == db_last
    assert api_first == db_first
    print("Matching scenario 3 (Student List API) works!")


def test_api_adapters_mapping():
    """Test that API field mappings are correctly defined"""
    from utils.api_adapters import (
        GRADES_API_FIELD_MAPPING,
        INTERNSHIPS_API_FIELD_MAPPING,
        STUDENT_LIST_API_FIELD_MAPPING,
    )

    assert "first_name" in GRADES_API_FIELD_MAPPING
    assert "last_name" in GRADES_API_FIELD_MAPPING

    assert "first_name" in INTERNSHIPS_API_FIELD_MAPPING
    assert "last_name" in INTERNSHIPS_API_FIELD_MAPPING

    assert "first_name" in STUDENT_LIST_API_FIELD_MAPPING
    assert "last_name" in STUDENT_LIST_API_FIELD_MAPPING

    print("All API field mappings defined!")


def test_api_adapters_parse_logic():
    """Test that parse functions can be imported and called"""
    from utils.api_adapters import GRADES_API_FIELD_MAPPING, normalize_api_data

    mock_data = {
        "studentName": "Dupont",
        "studentFirstName": "Alice",
        "ues": [],
    }

    result = normalize_api_data(mock_data, GRADES_API_FIELD_MAPPING)

    assert result["first_name"] == "Alice"
    assert result["last_name"] == "Dupont"
    print("API data normalization works!")


if __name__ == "__main__":
    print("\n Running Student Matching Strategy Tests...\n")

    test_normalize_name_lowercase()
    print("✓ Lowercase normalization")

    test_normalize_name_accents()
    print("✓ Accent removal")

    test_normalize_name_whitespace()
    print("✓ Whitespace trimming")

    test_normalize_name_combined()
    print("✓ Combined transformations")

    test_matching_scenario_1()
    test_matching_scenario_2()
    test_matching_scenario_3()

    test_api_adapters_mapping()
    test_api_adapters_parse_logic()

    print("\n ALL TESTS PASSED! Matching strategy is working correctly!\n")
