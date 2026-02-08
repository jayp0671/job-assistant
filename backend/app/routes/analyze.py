import os
import tempfile
from fastapi import APIRouter, UploadFile, File, Form, HTTPException

from app.services.pdf_extract import extract_pdf_text
from app.services.scraping import scrape_job_text
from app.services.scoring_agent import score_resume_against_jd

router = APIRouter()

@router.post("/")
async def analyze(
    resume: UploadFile = File(...),
    jd_text: str = Form(None),
    jd_url: str = Form(None)
):
    if not jd_text and not jd_url:
        raise HTTPException(status_code=400, detail="Provide jd_text or jd_url")

    # Save resume temporarily
    suffix = os.path.splitext(resume.filename or "")[-1] or ".pdf"
    tmp_path = None

    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        tmp_path = tmp.name
        content = await resume.read()
        tmp.write(content)

    try:
        # 1) Extract resume text
        resume_text = extract_pdf_text(tmp_path)
        if not resume_text:
            raise HTTPException(
                status_code=400,
                detail="Could not extract text from PDF (is it scanned image?)"
            )

        # 2) Determine final JD text
        final_jd_text = (jd_text or "").strip()

        # If URL provided, scrape and override ONLY if it returns text
        if jd_url and jd_url.strip():
            try:
                scraped = scrape_job_text(jd_url.strip())
                scraped = (scraped or "").strip()
                if scraped:
                    final_jd_text = scraped
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Failed to scrape URL: {str(e)}")

        if not final_jd_text:
            raise HTTPException(
                status_code=400,
                detail="JD text is empty after processing. Paste JD text or use a different URL."
            )

        # 3) Run scoring agent (your existing logic)
        result = score_resume_against_jd(resume_text, final_jd_text)

        # 4) Return original result + extra fields for AI Fit Report
        #    (Keeps backwards compatibility with your frontend)
        if isinstance(result, dict):
            result["resume_text"] = resume_text
            result["jd_text_used"] = final_jd_text
            result["jd_source"] = "url" if (jd_url and jd_url.strip()) else "text"
            result["jd_url"] = jd_url.strip() if jd_url else None
            return result

        # If scoring_agent returns something unexpected, still respond safely
        return {
            "result": result,
            "resume_text": resume_text,
            "jd_text_used": final_jd_text,
            "jd_source": "url" if (jd_url and jd_url.strip()) else "text",
            "jd_url": jd_url.strip() if jd_url else None,
        }

    finally:
        if tmp_path:
            try:
                os.remove(tmp_path)
            except Exception:
                pass
