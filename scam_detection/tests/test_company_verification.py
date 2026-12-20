
from app.services.company_verification import (
    verify_company_website,
    extract_website_domain
)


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


def test_extract_domain_from_https_url():
    result = extract_website_domain("https://www.google.com")
    assert result == "google.com"


def test_extract_domain_without_www():
    result = extract_website_domain("https://example.com")
    assert result == "example.com"


def test_extract_domain_without_protocol():
    result = extract_website_domain("microsoft.com")
    assert result == "microsoft.com"
