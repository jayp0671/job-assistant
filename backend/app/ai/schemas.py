from pydantic import BaseModel, Field, field_validator
from typing import List, Literal, Optional


class Evidence(BaseModel):
    source: Literal["resume", "job_description"]
    quote: str = Field(..., description="Exact short quote from the source text")
    reason: str = Field(..., description="Why this quote matters")

    @field_validator("source", mode="before")
    @classmethod
    def normalize_source(cls, v):
        """
        Models sometimes return 'Resume', 'JD', 'Job Description', etc.
        Normalize those to the strict enum values so we don't 500.
        """
        if v is None:
            return "resume"
        s = str(v).strip().lower()

        if s in {"resume", "cv"}:
            return "resume"
        if s in {"job_description", "job description", "jd", "jobdesc", "job desc"}:
            return "job_description"

        # Fallback (keeps server from crashing if model outputs garbage)
        return "resume"


class Strength(BaseModel):
    title: str
    evidence: List[Evidence]


class Gap(BaseModel):
    title: str
    impact: Literal["low", "medium", "high"]
    evidence_from_jd: List[Evidence]
    fix: str

    @field_validator("impact", mode="before")
    @classmethod
    def normalize_impact(cls, v):
        """
        Enforce 'low'|'medium'|'high'. If the model returns a sentence,
        default to 'medium' rather than throwing a 500.
        """
        if v is None:
            return "medium"
        s = str(v).strip().lower()

        if s in {"low", "l"} or s.startswith("low"):
            return "low"
        if s in {"medium", "med", "m"} or s.startswith("med"):
            return "medium"
        if s in {"high", "h"} or s.startswith("high"):
            return "high"

        # Heuristic: if it contains certain words, guess severity
        if any(w in s for w in ["critical", "must", "required", "mandatory"]):
            return "high"
        if any(w in s for w in ["nice", "bonus", "optional", "plus"]):
            return "low"

        return "medium"


class ResumeEdits(BaseModel):
    bullet_rewrites: List[str] = Field(
        default_factory=list, description="Ready-to-paste bullets"
    )
    keywords_to_add: List[str] = Field(default_factory=list)
    sections_to_update: List[str] = Field(default_factory=list)


class FitReport(BaseModel):
    fit_score: int = Field(..., ge=0, le=100)
    summary: str
    strengths: List[Strength]
    gaps: List[Gap]
    recommended_edits: ResumeEdits
    ats_keywords: List[str] = Field(default_factory=list)

    @field_validator("fit_score", mode="before")
    @classmethod
    def coerce_fit_score(cls, v):
        """
        Sometimes models return '85/100' or '85%'. Coerce to int safely.
        """
        if isinstance(v, int):
            return max(0, min(100, v))
        if v is None:
            return 0
        s = str(v).strip()
        # extract first integer in the string
        num = ""
        for ch in s:
            if ch.isdigit():
                num += ch
            elif num:
                break
        try:
            n = int(num) if num else 0
        except Exception:
            n = 0
        return max(0, min(100, n))


class FitReportRequest(BaseModel):
    resume_text: str
    job_description_text: str
    target_role: Optional[str] = None
