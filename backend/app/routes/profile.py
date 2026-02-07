import json
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.db.database import SessionLocal, Base, engine
from app.db.crud import upsert_profile, get_profile

Base.metadata.create_all(bind=engine)

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class ProfileIn(BaseModel):
    data: dict

@router.get("")
def read_profile(db: Session = Depends(get_db)):
    row = get_profile(db)
    return {"data": json.loads(row.data_json)} if row else {"data": None}

@router.post("")
def save_profile(payload: ProfileIn, db: Session = Depends(get_db)):
    row = upsert_profile(db, payload.data)
    return {"ok": True, "data": json.loads(row.data_json)}
