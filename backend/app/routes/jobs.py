from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import Optional, Generator

from app.db.database import SessionLocal, Base, engine
from app.db.crud import create_job, list_jobs, get_job, patch_job, delete_job

Base.metadata.create_all(bind=engine)

router = APIRouter()

def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class JobIn(BaseModel):
    company: Optional[str] = None
    title: Optional[str] = None
    job_url: Optional[str] = None
    status: str = "NOT_STARTED"
    jd_text: Optional[str] = None
    analysis_json: Optional[str] = None
    notes: Optional[str] = None

class JobPatch(BaseModel):
    company: Optional[str] = None
    title: Optional[str] = None
    job_url: Optional[str] = None
    status: Optional[str] = None
    jd_text: Optional[str] = None
    analysis_json: Optional[str] = None
    notes: Optional[str] = None

@router.get("")
def get_jobs(db: Session = Depends(get_db)):
    rows = list_jobs(db)
    return [
        {
            "id": r.id,
            "company": r.company,
            "title": r.title,
            "job_url": r.job_url,
            "status": r.status,
            "created_at": r.created_at.isoformat() if r.created_at else None,
            "updated_at": r.updated_at.isoformat() if r.updated_at else None,
        }
        for r in rows
    ]

@router.post("")
def add_job(payload: JobIn, db: Session = Depends(get_db)):
    r = create_job(db, payload.model_dump())
    return {"id": r.id}

@router.get("/{job_id}")
def read_job(job_id: int, db: Session = Depends(get_db)):
    r = get_job(db, job_id)
    if not r:
        raise HTTPException(status_code=404, detail="Job not found")

    return {
        "id": r.id,
        "company": r.company,
        "title": r.title,
        "job_url": r.job_url,
        "status": r.status,
        "jd_text": r.jd_text,
        "analysis_json": r.analysis_json,
        "notes": r.notes,
        "created_at": r.created_at.isoformat() if r.created_at else None,
        "updated_at": r.updated_at.isoformat() if r.updated_at else None,
    }

@router.patch("/{job_id}")
def update_job(job_id: int, payload: JobPatch, db: Session = Depends(get_db)):
    updates = payload.model_dump(exclude_unset=True)
    r = patch_job(db, job_id, updates)
    if not r:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"ok": True}

@router.delete("/{job_id}")
def remove_job(job_id: int, db: Session = Depends(get_db)):
    ok = delete_job(db, job_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"ok": True}
