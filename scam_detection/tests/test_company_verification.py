
from app.services.company_verification import verify_company_website


def test_missing_company_website():
    result = verify_company_website(None)

    assert result["status"] == "inconclusive"
    assert "No company website was provided." in result["evidence"]


def test_invalid_website_is_handled():
    result = verify_company_website(
        "https://this-domain-should-not-exist-123456789.com"
    )

    assert result["status"] == "inconclusive"
    assert len(result["evidence"]) > 0
