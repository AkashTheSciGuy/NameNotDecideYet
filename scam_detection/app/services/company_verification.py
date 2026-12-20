
import httpx
from bs4 import BeautifulSoup
from urllib.parse import urlsplit


def extract_website_domain(website: str):
    if not website.startswith(("http://", "https://")):
        website = "https://" + website

    parsed = urlsplit(website)

    if not parsed.hostname:
        return None

    domain = parsed.hostname.lower().rstrip(".")

    if domain.startswith("www."):
        domain = domain[4:]

    return domain


def verify_company_website(website: str | None):

    if not website:
        return {
            "status": "inconclusive",
            "website_domain": None,
            "evidence": ["No company website was provided."]
        }

    try:
        domain = extract_website_domain(website)

        if not domain:
            return {
                "status": "inconclusive",
                "website_domain": None,
                "evidence": ["Invalid company website address."]
            }

        if not website.startswith(("http://", "https://")):
            website = "https://" + website

        response = httpx.get(
            website,
            timeout=10,
            follow_redirects=True,
            headers={"User-Agent": "Mozilla/5.0"}
        )

        if response.status_code >= 400:
            return {
                "status": "inconclusive",
                "website_domain": domain,
                "evidence": [
                    f"Company website returned HTTP status "
                    f"{response.status_code}."
                ]
            }

        soup = BeautifulSoup(response.text, "html.parser")

        title = (
            soup.title.string.strip()
            if soup.title and soup.title.string
            else "No page title found"
        )

        return {
            "status": "website_accessible",
            "website_domain": domain,
            "evidence": [
                f"Website responded successfully: {response.url}",
                f"Website domain: {domain}",
                f"Website title: {title}"
            ]
        }

    except (httpx.RequestError, ValueError):
        return {
            "status": "inconclusive",
            "website_domain": None,
            "evidence": [
                "Company website could not be accessed."
            ]
        }
