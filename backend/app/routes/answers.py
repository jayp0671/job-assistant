import json
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import Optional

from app.db.database import SessionLocal
from app.db.crud import get_profile, get_job, patch_job
from app.services.answers_agent import build_answer

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class AnswerReq(BaseModel):
    job_id: int
    question: str
    # optional override, but default uses saved JD
    jd_text: Optional[str] = None

@router.post("")
def generate_answer(payload: AnswerReq, db: Session = Depends(get_db)):
    prof_row = get_profile(db)
    if not prof_row:
        raise HTTPException(status_code=400, detail="No profile found. Complete onboarding first.")
    profile = json.loads(prof_row.data_json)

    job = get_job(db, payload.job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    jd_text = payload.jd_text or (job.jd_text or "")
    if not jd_text.strip():
        raise HTTPException(status_code=400, detail="Job has no JD text. Add JD text or re-run analysis.")

    result = build_answer(payload.question, profile, jd_text)

    # Save last generated answer into notes (lightweight MVP)
    # existing = job.notes or ""
    # snippet = f"\n\n---\nQ: {payload.question}\nA: {result['answer']}\n"
    # patch_job(db, payload.job_id, {"notes": existing + snippet})

    return result
