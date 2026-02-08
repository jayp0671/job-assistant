import json
from datetime import datetime
from sqlalchemy.orm import Session
from app.db.models import UserProfile, Job

# -------- Profile --------
def upsert_profile(db: Session, data: dict):
    row = db.query(UserProfile).first()
    if row:
        row.data_json = json.dumps(data)
    else:
        row = UserProfile(data_json=json.dumps(data))
        db.add(row)
    db.commit()
    db.refresh(row)
    return row

def get_profile(db: Session):
    return db.query(UserProfile).first()

# -------- Jobs --------
def create_job(db: Session, job: dict):
    row = Job(
        company=job.get("company"),
        title=job.get("title"),
        job_url=job.get("job_url"),
        status=job.get("status", "NOT_STARTED"),
        jd_text=job.get("jd_text"),
        analysis_json=job.get("analysis_json"),
        notes=job.get("notes"),
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row

def list_jobs(db: Session):
    return db.query(Job).order_by(Job.id.desc()).all()

def get_job(db: Session, job_id: int):
    return db.query(Job).filter(Job.id == job_id).first()

def delete_job(db: Session, job_id: int) -> bool:
    row = get_job(db, job_id)
    if not row:
        return False
    db.delete(row)
    db.commit()
    return True

def patch_job(db: Session, job_id: int, updates: dict):
    row = get_job(db, job_id)
    if not row:
        return None

    # Allowed fields
    for field in ["company", "title", "job_url", "status", "jd_text", "analysis_json", "notes"]:
        if field in updates and updates[field] is not None:
            setattr(row, field, updates[field])

    row.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(row)
    return row
