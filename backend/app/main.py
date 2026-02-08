from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.profile import router as profile_router
from app.routes.analyze import router as analyze_router
from app.routes.answers import router as answers_router
from app.routes.jobs import router as jobs_router
from app.routes.jd import router as jd_router
from app.routes.jd_playwright import router as jd_pw_router
from app.routes import ai

app = FastAPI(title="Job Assistant API")

app.include_router(ai.router)

app.include_router(jd_pw_router, prefix="/api/jd", tags=["jd"])

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(profile_router, prefix="/api/profile", tags=["profile"])
app.include_router(analyze_router, prefix="/api/analyze", tags=["analyze"])
app.include_router(answers_router, prefix="/api/answers", tags=["answers"])
app.include_router(jobs_router, prefix="/api/jobs", tags=["jobs"])
app.include_router(jd_router, prefix="/api/jd", tags=["jd"])

@app.get("/health")
def health():
    return {"ok": True}
