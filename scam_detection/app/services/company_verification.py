
import httpx
from bs4 import BeautifulSoup


def verify_company_website(website: str | None):

    if not website:
        return {
            "status": "inconclusive",
            "evidence": ["No company website was provided."]
        }

    if not website.startswith(("http://", "https://")):
        website = "https://" + website

    try:
        response = httpx.get(
            website,
            timeout=10,
            follow_redirects=True,
            headers={"User-Agent": "Mozilla/5.0"}
        )

        if response.status_code >= 400:
            return {
                "status": "inconclusive",
                "evidence": [
                    f"Company website returned HTTP status "
                    f"{response.status_code}."
                ]
            }

        soup = BeautifulSoup(response.text, "html.parser")

        title = soup.title.string.strip() if (
            soup.title and soup.title.string
        ) else "No page title found"

        return {
            "status": "website_accessible",
            "evidence": [
                f"Website responded successfully: {response.url}",
                f"Website title: {title}"
            ]
        }

    except httpx.RequestError:
        return {
            "status": "inconclusive",
            "evidence": [
                "Company website could not be accessed."
            ]
        }
