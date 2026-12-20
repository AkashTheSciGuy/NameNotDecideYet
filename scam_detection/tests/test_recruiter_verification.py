
from app.services.recruiter_verification import (
    verify_recruiter_email,
    compare_company_and_recruiter_domains
)


# Recruiter email verification tests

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


# Company and recruiter domain matching tests

def test_matching_company_and_recruiter_domains():
    result = compare_company_and_recruiter_domains(
        "acme.com",
        "hr@acme.com"
    )
    assert result["status"] == "domain_match"


def test_matching_subdomains():
    result = compare_company_and_recruiter_domains(
        "acme.com",
        "hr@careers.acme.com"
    )
    assert result["status"] == "domain_match"


def test_different_custom_domains():
    result = compare_company_and_recruiter_domains(
        "acme.com",
        "hr@othercompany.com"
    )
    assert result["status"] == "domain_mismatch"


def test_personal_email_provider_domain_comparison():
    result = compare_company_and_recruiter_domains(
        "acme.com",
        "hr@gmail.com"
    )
    assert result["status"] == "personal_email_provider"


def test_missing_domain_information():
    result = compare_company_and_recruiter_domains(
        None,
        "hr@acme.com"
    )
    assert result["status"] == "inconclusive"


# Domain matching edge-case tests

def test_unrelated_domain_is_not_a_match():
    result = compare_company_and_recruiter_domains(
        "notacme.com",
        "hr@acme.com"
    )
    assert result["status"] == "domain_mismatch"


def test_company_domain_with_www_prefix():
    result = compare_company_and_recruiter_domains(
        "www.acme.com",
        "hr@acme.com"
    )
    assert result["status"] == "domain_match"


def test_invalid_company_domain():
    result = compare_company_and_recruiter_domains(
        "invalid_domain",
        "hr@acme.com"
    )
    assert result["status"] == "inconclusive"


def test_invalid_recruiter_domain():
    result = compare_company_and_recruiter_domains(
        "acme.com",
        "hr@invalid_domain"
    )
    assert result["status"] == "inconclusive"
