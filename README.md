# AI-Powered Job Application Assistant

An AI-powered co-pilot that streamlines the job application process by helping users analyze resumes against job descriptions, generate tailored application answers, track applications, and quickly autofill applications using a stored profile.

This project was built as part of an AI Engineering internship assignment.

---

## Core Features

### Resume → Job Description Analysis
Upload a resume (PDF) and compare it to a job description to receive:

- Match score
- Summary of fit
- Strengths
- Missing keywords
- Suggestions for improvement

---

### Application Dashboard
Track all applications in one place with statuses like:

- Not Started
- In Progress
- Submitted
- Interview Requested
- Offer
- Rejected

Users can update job info and save notes.

---

### Tailored Answer Agent
Generates personalized answers to common application questions:

- Why are you a good fit?
- Tell me about yourself
- What is your biggest strength?

Answers are editable and can be saved to job notes.

---

### Autofill Agent (Web App MVP)
Stores job preferences and personal info and provides:

- Copy-ready application fields
- Exportable profile JSON
- Demo form autofill
- One-click copy for quick applications

---

## Tech Stack

### Frontend
- Next.js (App Router)
- React
- TailwindCSS
- TypeScript

### Backend
- FastAPI
- SQLAlchemy
- SQLite

### AI Layer
- Agent architecture with structured outputs
- Prompt engineering patterns
- Extendable to LLM APIs (DeepSeek / Azure / OpenAI)

---

## Project Structure

    job-assistant/
    ├── frontend/   # Next.js frontend
    └── backend/    # FastAPI backend

---

## Running Locally

### Backend

    cd backend
    python -m venv .venv
    .venv\Scripts\activate
    pip install -r requirements.txt
    uvicorn app.main:app --reload --port 8000

### Frontend

    cd frontend
    npm install
    npm run dev

Open in browser:

    http://localhost:3000

---

## Demo Flow

1. Complete onboarding
2. Upload resume + JD for analysis
3. Dashboard shows job entry
4. Generate tailored answers
5. Save notes
6. Use autofill pack

---

## Known Limitations

- Autofill works within web app demo rather than browser extension.
- No authentication layer yet.
- Resume parsing is simplified.
- LLM integration currently rule-based (free version).

---

## Future Improvements

- Browser extension autofill
- Authentication & encryption
- Multi-user support
- Real JD scraping
- LLM-backed reasoning
- Application analytics

---

## Author

Jay Patel  
AI Engineer Intern - PMAccelerate
