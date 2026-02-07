import re
from collections import Counter

COMMON_SKILLS = [
    "python","sql","fastapi","django","flask","pandas","numpy","spark",
    "aws","gcp","azure","docker","kubernetes","react","next.js","typescript",
    "llm","rag","nlp","computer vision","pytorch","tensorflow","scikit-learn"
]

# Very small stopword list to reduce junk "top keywords"
STOPWORDS = {
    "and","or","the","a","an","to","of","in","for","on","with","as","at","by","from",
    "this","that","are","is","be","will","you","we","our","your","their","they","it",
    "role","roles","job","work","team","teams","experience","required","preferred",
    "about","including","such","ability","skills","skill","responsibilities"
}

def tokenize(text: str) -> list[str]:
    """
    Lowercase + keep common tech punctuation.
    """
    text = text.lower()
    text = re.sub(r"[^a-z0-9\+\.\#\s]", " ", text)
    toks = [t.strip() for t in text.split() if len(t.strip()) > 1]
    # Drop stopwords + pure numbers
    out = []
    for t in toks:
        if t in STOPWORDS:
            continue
        if t.isdigit():
            continue
        out.append(t)
    return out

def skill_hits(text: str) -> set[str]:
    t = (text or "").lower()
    hits = set()
    for s in COMMON_SKILLS:
        if s in t:
            hits.add(s)
    return hits

def _score_label(score: int) -> str:
    if score >= 75:
        return "strong"
    if score >= 55:
        return "moderate"
    return "low"

def _make_summary(
    score: int,
    overlap_ratio: float,
    shared_skills: list[str],
    missing_skills: list[str],
    ats_risks: list[str],
) -> str:
    """
    Deterministic, human-readable summary based on computed signals.
    """
    label = _score_label(score)

    # Pick 2–4 highlight skills
    shared_preview = ", ".join(shared_skills[:4]) if shared_skills else ""
    missing_preview = ", ".join(missing_skills[:4]) if missing_skills else ""

    # Overlap descriptor
    if overlap_ratio >= 0.35:
        overlap_desc = "good keyword alignment"
    elif overlap_ratio >= 0.22:
        overlap_desc = "some keyword alignment"
    else:
        overlap_desc = "limited keyword alignment"

    parts = []
    parts.append(f"Overall match is {label} (score {score}/100) with {overlap_desc}.")

    if shared_skills:
        parts.append(f"Your resume already reflects key skills like {shared_preview}.")
    else:
        parts.append("Your resume does not strongly surface common role keywords from the JD.")

    if missing_skills:
        parts.append(f"To improve fit, consider emphasizing: {missing_preview}.")
    else:
        parts.append("You appear to cover most of the recognizable JD skills in your resume.")

    if ats_risks:
        # include just 1 ATS risk in summary to keep it short
        parts.append(f"ATS note: {ats_risks[0]}")

    return " ".join(parts)

def score_resume_against_jd(resume_text: str, jd_text: str) -> dict:
    resume_text = resume_text or ""
    jd_text = jd_text or ""

    r_tokens = tokenize(resume_text)
    j_tokens = tokenize(jd_text)

    r_count = Counter(r_tokens)
    j_count = Counter(j_tokens)

    # keyword overlap
    jd_top = [w for w, _ in j_count.most_common(60)]
    overlap = [w for w in jd_top if r_count.get(w, 0) > 0]

    # skill coverage
    jd_skills = skill_hits(jd_text)
    res_skills = skill_hits(resume_text)
    shared = sorted(list(jd_skills & res_skills))
    missing_skills = sorted(list(jd_skills - res_skills))

    # score (weighted)
    overlap_ratio = len(overlap) / max(1, len(jd_top))
    skill_ratio = (len(shared) / max(1, len(jd_skills))) if jd_skills else 0.6

    score = int(round(100 * (0.6 * overlap_ratio + 0.4 * skill_ratio)))
    score = max(5, min(95, score))

    strengths = []
    if shared:
        strengths.append(f"Shares relevant skills: {', '.join(shared[:6])}")
    if overlap_ratio > 0.30:
        strengths.append("Strong keyword overlap with the job description.")
    elif overlap_ratio > 0.20:
        strengths.append("Decent keyword overlap; a few targeted additions could help.")
    else:
        strengths.append("Keyword coverage looks low; adding targeted JD phrasing could improve match.")

    gaps = []
    if missing_skills:
        gaps.append({
            "gap": f"Missing {min(6, len(missing_skills))} JD skills/keywords in resume",
            "fix": f"Consider adding or emphasizing: {', '.join(missing_skills[:6])}",
            "priority": "HIGH" if len(missing_skills) >= 4 else "MED"
        })

    ats_risks = []
    if overlap_ratio < 0.20:
        ats_risks.append("Low keyword overlap may reduce ATS match.")
    if len(resume_text) < 1200:
        ats_risks.append("Resume text seems short—ensure your PDF is selectable text (not an image).")

    summary = _make_summary(
        score=score,
        overlap_ratio=overlap_ratio,
        shared_skills=shared,
        missing_skills=missing_skills,
        ats_risks=ats_risks,
    )

    # Confidence heuristic: more JD text + more overlap => more confidence
    jd_len = len(jd_text)
    base_conf = 0.55
    if jd_len > 2500:
        base_conf += 0.05
    if jd_len > 6000:
        base_conf += 0.05
    if overlap_ratio > 0.25:
        base_conf += 0.05
    if overlap_ratio > 0.35:
        base_conf += 0.05
    confidence = max(0.45, min(0.85, base_conf))

    return {
        "match_score": score,
        "summary": summary,
        "strengths": strengths,
        "gaps": gaps,
        "missing_keywords": missing_skills[:12],
        "suggested_bullets": [],  # keep empty for now (still MVP)
        "ats_risks": ats_risks,
        "confidence": round(confidence, 2),
        # optional debug fields (frontend can ignore)
        "debug": {
            "overlap_ratio": round(overlap_ratio, 3),
            "skill_ratio": round(skill_ratio, 3),
            "jd_skills": sorted(list(jd_skills))[:30],
            "shared_skills": shared[:30],
        }
    }
