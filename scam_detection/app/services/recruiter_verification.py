
import re
from email.utils import parseaddr


FREE_EMAIL_PROVIDERS = {
    "gmail.com",
    "yahoo.com",
    "outlook.com",
    "hotmail.com",
    "proton.me",
    "icloud.com",
}


def normalize_domain(domain: str | None):
    if not domain:
        return None

    domain = domain.strip().lower().rstrip(".")

    if domain.startswith("www."):
        domain = domain[4:]

    # Accept only valid-looking DNS hostnames.
    if len(domain) > 253:
        return None

    domain_pattern = (
        r"^(?=.{1,253}$)"
        r"(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+"
        r"[a-z]{2,63}$"
    )

    if not re.fullmatch(domain_pattern, domain):
        return None

    return domain


def verify_recruiter_email(email: str | None):

    if not email:
        return {
            "status": "inconclusive",
            "evidence": ["No recruiter email was provided."]
        }

    email = email.strip().lower()
    parsed_email = parseaddr(email)[1]

    email_pattern = (
        r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$"
    )

    if not re.fullmatch(email_pattern, parsed_email):
        return {
            "status": "invalid_format",
            "evidence": ["Recruiter email format is invalid."]
        }

    domain = parsed_email.split("@")[1]

    if domain in FREE_EMAIL_PROVIDERS:
        return {
            "status": "personal_email_provider",
            "evidence": [
                f"Email uses a public email provider: {domain}.",
                "A public email address does not prove fraud."
            ]
        }

    return {
        "status": "custom_domain",
        "evidence": [
            f"Email uses a custom domain: {domain}.",
            "The domain's ownership and connection to the company "
            "have not yet been verified."
        ]
    }


def compare_company_and_recruiter_domains(
    website_domain: str | None,
    recruiter_email: str | None
):

    if not website_domain or not recruiter_email:
        return {
            "status": "inconclusive",
            "evidence": [
                "Company website domain or recruiter email is missing."
            ]
        }

    website_domain = normalize_domain(website_domain)

    if not website_domain:
        return {
            "status": "inconclusive",
            "evidence": ["Company website domain is invalid."]
        }

    email = recruiter_email.strip().lower()
    parsed_email = parseaddr(email)[1]

    email_pattern = (
        r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$"
    )

    if not re.fullmatch(email_pattern, parsed_email):
        return {
            "status": "inconclusive",
            "evidence": ["Recruiter email format is invalid."]
        }

    raw_recruiter_domain = parsed_email.split("@")[1]

    if raw_recruiter_domain in FREE_EMAIL_PROVIDERS:
        return {
            "status": "personal_email_provider",
            "evidence": [
                f"Recruiter uses a public email provider: "
                f"{raw_recruiter_domain}.",
                "A personal email address does not prove fraud."
            ]
        }

    recruiter_domain = normalize_domain(raw_recruiter_domain)

    if not recruiter_domain:
        return {
            "status": "inconclusive",
            "evidence": ["Recruiter email domain is invalid."]
        }

    domains_match = (
        website_domain == recruiter_domain
        or website_domain.endswith("." + recruiter_domain)
        or recruiter_domain.endswith("." + website_domain)
    )

    if domains_match:
        return {
            "status": "domain_match",
            "evidence": [
                f"Company website domain: {website_domain}.",
                f"Recruiter email domain: {recruiter_domain}.",
                "The company and recruiter domains are consistent."
            ]
        }

    return {
        "status": "domain_mismatch",
        "evidence": [
            f"Company website domain: {website_domain}.",
            f"Recruiter email domain: {recruiter_domain}.",
            "The domains differ and require further verification."
        ]
    }
