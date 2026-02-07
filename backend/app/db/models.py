from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime
from app.db.database import Base

class UserProfile(Base):
    __tablename__ = "user_profile"
    id = Column(Integer, primary_key=True, index=True)
    data_json = Column(Text, nullable=False)

class Job(Base):
    __tablename__ = "jobs"
    id = Column(Integer, primary_key=True, index=True)

    company = Column(String, nullable=True)
    title = Column(String, nullable=True)
    job_url = Column(String, nullable=True)

    status = Column(String, nullable=False, default="NOT_STARTED")

    jd_text = Column(Text, nullable=True)
    analysis_json = Column(Text, nullable=True)

    notes = Column(Text, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, nullable=False)
