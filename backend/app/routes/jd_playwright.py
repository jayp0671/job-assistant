from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import re
from playwright.sync_api import sync_playwright

router = APIRouter()

class FetchReq(BaseModel):
    url: str

def _clean_text(txt: str) -> str:
    lines = [ln.strip() for ln in txt.splitlines()]
    lines = [ln for ln in lines if ln]
    # drop super short noise
    lines = [ln for ln in lines if len(ln) >= 3]
    return "\n".join(lines)

@router.post("/fetch_playwright")
def fetch_jd_playwright(payload: FetchReq):
    url = payload.url.strip()
    if not url.startswith("http"):
        raise HTTPException(status_code=400, detail="Invalid URL")

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page()
            page.goto(url, wait_until="networkidle", timeout=45000)

            # Try to focus on main content if present
            # (Fallback to whole page text)
            main = page.locator("main")
            if main.count() > 0:
                txt = main.inner_text(timeout=5000)
            else:
                txt = page.inner_text("body", timeout=5000)

            title = page.title()
            browser.close()

        txt = _clean_text(txt)
        # Basic boilerplate trim (optional)
        txt = re.sub(r"\n{3,}", "\n\n", txt)

        if len(txt) < 400:
            raise HTTPException(status_code=422, detail="Could not extract enough JD text even with Playwright.")

        if len(txt) > 35000:
            txt = txt[:35000]

        return {
            "jd_text": txt,
            "title_guess": title.strip() if title else "",
            "company_guess": "",
            "source_url": url,
            "chars": len(txt),
            "mode": "playwright",
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Playwright scrape failed: {e}")
