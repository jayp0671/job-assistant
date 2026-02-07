import os
import tempfile
from fastapi import APIRouter, UploadFile, File, Form, HTTPException

from app.services.pdf_extract import extract_pdf_text
from app.services.scraping import scrape_job_text
from app.services.scoring_agent import score_resume_against_jd

router = APIRouter()

@router.post("")
async def analyze(
    resume: UploadFile = File(...),
    jd_text: str = Form(None),
    jd_url: str = Form(None)
):
    if not jd_text and not jd_url:
        raise HTTPException(status_code=400, detail="Provide jd_text or jd_url")

    # Save resume temporarily
    suffix = os.path.splitext(resume.filename or "")[-1] or ".pdf"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        tmp_path = tmp.name
        content = await resume.read()
        tmp.write(content)

    try:
        resume_text = extract_pdf_text(tmp_path)
        if not resume_text:
            raise HTTPException(status_code=400, detail="Could not extract text from PDF (is it scanned image?)")

        final_jd_text = jd_text
        if jd_url:
            try:
                final_jd_text = scrape_job_text(jd_url)
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Failed to scrape URL: {str(e)}")

        result = score_resume_against_jd(resume_text, final_jd_text)
        return result
    finally:
        try:
            os.remove(tmp_path)
        except Exception:
            pass
