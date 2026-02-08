from fastapi import APIRouter, HTTPException
from app.ai.schemas import FitReportRequest, FitReport
from app.ai.provider import generate_json, LLMError
from app.ai.provider import generate_json_with_repair

router = APIRouter(prefix="/ai", tags=["ai"])

# Hard rules: grounded, enum-safe, no generic fluff
_SCHEMA_HINT = """
Return ONLY JSON (no markdown, no prose).

HARD RULES (MUST FOLLOW):
1) Do NOT mention or praise any skill unless it appears in JOB_DESCRIPTION_TEXT (case-insensitive match).
   - Example: If JD does NOT mention "aws", do NOT include AWS in strengths/keywords/gaps/fixes.
2) Every Strength must include >= 1 evidence item with source="job_description" quoting the JD line that justifies it.
3) Every Gap must include >= 1 evidence item in evidence_from_jd with source="job_description" quoting the JD line that requires it.
4) impacts must be exactly one of: "low" | "medium" | "high" (lowercase).
   - Use "high" for core requirements ("Strong", "Extensive", "must", "critical") and repeated items.
5) Evidence.source must be exactly: "resume" or "job_description" (lowercase).
6) Fixes must be actionable edits (NOT vibes). Prefer:
   - ready-to-paste resume bullets with metrics/placeholders, OR
   - exact placement instructions (e.g., "Add to Skills: ...", "In Project X add bullet: ...").

Required JSON shape:
{
  "fit_score": 0-100,
  "summary": "string",
  "strengths": [
    {
      "title": "string",
      "evidence": [
        {"source":"job_description","quote":"string","reason":"string"},
        {"source":"resume","quote":"string","reason":"string"}
      ]
    }
  ],
  "gaps": [
    {
      "title":"string",
      "impact":"low|medium|high",
      "evidence_from_jd":[{"source":"job_description","quote":"string","reason":"string"}],
      "fix":"string"
    }
  ],
  "recommended_edits": {
    "bullet_rewrites": ["string"],
    "keywords_to_add": ["string"],
    "sections_to_update": ["string"]
  },
  "ats_keywords": ["string"]
}
"""

def _jd_contains(jd_lower: str, term: str) -> bool:
    t = (term or "").strip().lower()
    if not t:
        return False
    return t in jd_lower

def _filter_to_jd(obj: dict, jd_text: str) -> dict:
    """
    Guardrail: even if the model slips, remove items not grounded in JD.
    We keep it simple/strict: keywords must appear in JD; strengths must have JD evidence;
    gaps must have JD evidence; everything else remains.
    """
    jd_lower = (jd_text or "").lower()

    # Strengths: require at least one job_description evidence quote
    strengths = obj.get("strengths") or []
    filtered_strengths = []
    for s in strengths:
        ev = (s or {}).get("evidence") or []
        has_jd_ev = any((e or {}).get("source") == "job_description" for e in ev)
        if has_jd_ev:
            filtered_strengths.append(s)
    obj["strengths"] = filtered_strengths

    # Gaps: require at least one job_description evidence_from_jd quote
    gaps = obj.get("gaps") or []
    filtered_gaps = []
    for g in gaps:
        ev = (g or {}).get("evidence_from_jd") or []
        has_jd_ev = any((e or {}).get("source") == "job_description" for e in ev)
        if has_jd_ev:
            filtered_gaps.append(g)
    obj["gaps"] = filtered_gaps

    # keywords_to_add must appear in JD
    rec = obj.get("recommended_edits") or {}
    k_add = rec.get("keywords_to_add") or []
    rec["keywords_to_add"] = [k for k in k_add if _jd_contains(jd_lower, str(k))]
    obj["recommended_edits"] = rec

    # ats_keywords must appear in JD
    ats = obj.get("ats_keywords") or []
    obj["ats_keywords"] = [k for k in ats if _jd_contains(jd_lower, str(k))]

    return obj

@router.post("/fit_report", response_model=FitReport)
async def fit_report(req: FitReportRequest):
    prompt = f"""
You will be given RESUME_TEXT and JOB_DESCRIPTION_TEXT.
Create a Fit Report that is STRICTLY GROUNDED in the JOB_DESCRIPTION_TEXT.

Remember:
- Do not include any skill unless it appears in the JD text.
- Strengths and gaps MUST cite JD quotes (job_description evidence).
- Provide concrete resume edits (copy-paste bullets or exact placement instructions).
- JSON only.

TARGET_ROLE: {req.target_role or ""}

RESUME_TEXT:
{req.resume_text}

JOB_DESCRIPTION_TEXT:
{req.job_description_text}
"""
    try:
        obj = await generate_json_with_repair(prompt=prompt, schema_hint=_SCHEMA_HINT)

        # Guardrail filter: remove anything not grounded in JD
        if isinstance(obj, dict):
            obj = _filter_to_jd(obj, req.job_description_text)

        return FitReport.model_validate(obj)

    except LLMError as e:
        raise HTTPException(status_code=502, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to build fit report: {e}")
