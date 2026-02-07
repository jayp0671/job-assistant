from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import re
import requests
from bs4 import BeautifulSoup

router = APIRouter()

class FetchReq(BaseModel):
    url: str

UA = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome Safari"
}

BOILERPLATE_PATTERNS = [
    r"equal opportunity employer",
    r"eeo",
    r"accommodations",
    r"privacy policy",
    r"cookie",
    r"applicant privacy",
    r"background check",
    r"right to work",
    r"salary range",
    r"for positions based in",
]

def _clean_text(txt: str) -> str:
    lines = [ln.strip() for ln in txt.splitlines()]
    lines = [ln for ln in lines if ln]
    # remove super short junk lines
    lines = [ln for ln in lines if len(ln) >= 3]
    return "\n".join(lines)

def _strip_boilerplate(txt: str) -> str:
    out_lines = []
    for ln in txt.splitlines():
        low = ln.lower()
        if any(re.search(pat, low) for pat in BOILERPLATE_PATTERNS):
            continue
        out_lines.append(ln)
    return "\n".join(out_lines)

def _extract_greenhouse(soup: BeautifulSoup) -> str:
    # Greenhouse typical container
    el = soup.select_one("#content") or soup.select_one(".content") or soup.select_one(".job__content")
    if not el:
        return ""
    return el.get_text("\n")

def _extract_lever(soup: BeautifulSoup) -> str:
    # Lever typical container
    el = soup.select_one(".posting") or soup.select_one(".posting-page") or soup.select_one(".content")
    if not el:
        return ""
    return el.get_text("\n")

def _extract_best_block(soup: BeautifulSoup) -> str:
    # Generic fallback: find the largest <main>/<article>/<section>/<div> text block
    candidates = soup.find_all(["main", "article", "section", "div"])
    best_text = ""
    best_len = 0

    for el in candidates:
        # skip tiny / navigational regions
        if el.get("class") and any("nav" in c or "footer" in c for c in el.get("class")):
            continue
        txt = el.get_text("\n", strip=True)
        if len(txt) > best_len:
            best_len = len(txt)
            best_text = txt

    return best_text

@router.post("/fetch")
def fetch_jd(payload: FetchReq):
    url = payload.url.strip()
    if not url.startswith("http"):
        raise HTTPException(status_code=400, detail="Invalid URL")

    try:
        r = requests.get(url, headers=UA, timeout=25)
        r.raise_for_status()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to fetch URL: {e}")

    soup = BeautifulSoup(r.text, "lxml")

    # Remove noisy tags
    for tag in soup(["script", "style", "noscript", "svg", "img"]):
        tag.decompose()

    # title guess
    title_guess = ""
    if soup.title and soup.title.string:
        title_guess = soup.title.string.strip()

    # company guess
    company_guess = ""
    og_site = soup.find("meta", property="og:site_name")
    if og_site and og_site.get("content"):
        company_guess = og_site["content"].strip()

    # Choose extractor based on domain
    text = ""
    if "greenhouse.io" in url:
        text = _extract_greenhouse(soup)
    elif "lever.co" in url:
        text = _extract_lever(soup)

    # Fallback if site-specific failed
    if not text or len(text) < 400:
        text = _extract_best_block(soup)

    text = _clean_text(text)
    text = _strip_boilerplate(text)

    # Truncate for safety
    if len(text) > 35000:
        text = text[:35000]

    if not text or len(text) < 200:
        raise HTTPException(
            status_code=422,
            detail="Could not extract enough JD text from this page. Try pasting the JD manually or use a different posting URL.",
        )

    return {
        "jd_text": text,
        "title_guess": title_guess,
        "company_guess": company_guess,
        "source_url": url,
        "chars": len(text),
    }
