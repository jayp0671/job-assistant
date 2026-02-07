import re

def build_answer(question: str, profile: dict, jd_text: str) -> dict:
    name = profile.get("name") or profile.get("full_name") or "I"
    role = profile.get("target_role") or profile.get("role") or "this role"

    skills = profile.get("skills") or []
    if isinstance(skills, str):
        skills = [s.strip() for s in skills.split(",") if s.strip()]

    # pull some JD keywords (simple)
    jd_lower = (jd_text or "").lower()
    keywords = []
    for k in ["python","sql","react","next","aws","docker","llm","api","fastapi","django","data","machine learning"]:
        if k in jd_lower:
            keywords.append(k)

    key_points = []
    if skills:
        key_points.append(f"Core skills: {', '.join(skills[:6])}")
    if keywords:
        key_points.append(f"Role-relevant keywords from JD: {', '.join(keywords[:6])}")
    key_points.append("Experience delivering features end-to-end and collaborating across teams.")

    q = (question or "").lower()
    if "strength" in q:
        answer = (
            f"My biggest strength is taking ambiguous problems and turning them into shippable solutions. "
            f"I break work into clear milestones, validate assumptions early, and iterate quickly. "
            f"For this {role}, I’d apply that approach to deliver reliable features that match the JD requirements."
        )
    elif "tell me about yourself" in q or "introduce" in q:
        answer = (
            f"I’m {name}. I focus on building practical software solutions and learning fast. "
            f"I’m applying for {role} because the work aligns with my interests and strengths. "
            f"I’m especially comfortable with {', '.join((skills or ['building products'])[:4])} and shipping end-to-end."
        )
    else:  # "why a good fit" default
        answer = (
            f"I’m a strong fit for {role} because my background lines up with what you’re looking for: "
            f"{', '.join((keywords or skills or ['problem-solving', 'building'])[:4])}. "
            f"I’m comfortable owning features end-to-end, communicating clearly, and iterating based on feedback."
        )

    return {
        "question": question,
        "answer": answer,
        "key_points": key_points,
        "evidence_used": {
            "profile_fields": ["skills", "role/name"],
            "jd_signals": keywords[:10],
        },
        "confidence": 0.7,
    }
