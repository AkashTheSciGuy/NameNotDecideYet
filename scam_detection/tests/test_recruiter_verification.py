
from app.services.recruiter_verification import verify_recruiter_email


def test_missing_recruiter_email():
    result = verify_recruiter_email(None)

    assert result["status"] == "inconclusive"


def test_invalid_email_format():
    result = verify_recruiter_email("invalid-email")

    assert result["status"] == "invalid_format"


def test_personal_email_provider():
    result = verify_recruiter_email("recruiter@gmail.com")

    assert result["status"] == "personal_email_provider"


def test_company_email_domain():
    result = verify_recruiter_email("hr@examplecompany.com")

    assert result["status"] == "custom_domain"


def test_email_is_case_insensitive():
    result = verify_recruiter_email("HR@GMAIL.COM")

    assert result["status"] == "personal_email_provider"
