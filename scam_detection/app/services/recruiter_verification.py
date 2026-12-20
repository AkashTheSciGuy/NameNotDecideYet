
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


def verify_recruiter_email(email: str | None):

    if not email:
        return {
            "status": "inconclusive",
            "evidence": ["No recruiter email was provided."]
        }

    email = email.strip().lower()

    parsed_email = parseaddr(email)[1]

    email_pattern = r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$"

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
