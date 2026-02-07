import re
import httpx
from bs4 import BeautifulSoup

def scrape_job_text(url: str, timeout: float = 12.0) -> str:
    headers = {
        "User-Agent": "Mozilla/5.0 (JobAssistantBot/1.0)"
    }
    with httpx.Client(follow_redirects=True, timeout=timeout, headers=headers) as client:
        r = client.get(url)
        r.raise_for_status()

    soup = BeautifulSoup(r.text, "lxml")

    # Remove junk
    for tag in soup(["script", "style", "noscript", "svg"]):
        tag.decompose()

    text = soup.get_text(separator="\n")
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"[ \t]{2,}", " ", text)
    return text.strip()
