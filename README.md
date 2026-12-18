# SevaVoice AI – Student Scholarship Assistant

A runnable prototype for EY Techathon 7.0 Problem Statement 1.

## What it does
- Voice input/output in supported browsers (Web Speech API).
- Telugu/English/Hindi interface language selection (speech support depends on browser/device).
- FastAPI backend.
- PDF/text ingestion from an organizer-approved information pack.
- TF-IDF retrieval with source/page references.
- Guided collection of only a small set of student details.
- Missing-information checklist and downloadable JSON case file.
- Refuses to make official eligibility decisions.

**Important:** The repository does not contain real scholarship rules. Add the organizer-approved information pack under `backend/knowledge/`. Until then, the assistant will explicitly say that it cannot verify requirements.

## Requirements
- Python 3.10+
- Node.js 18+
- A modern browser (Chrome/Edge recommended for speech recognition)

## 1. Start the backend
```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API: http://127.0.0.1:8000  
Health: http://127.0.0.1:8000/health

## 2. Add approved documents
Copy the organizer-approved PDFs or TXT files into `backend/knowledge/`, then restart the backend.
Only use material that the organizer has approved. The app extracts PDF page numbers and returns matching source snippets.

## 3. Start the frontend
In another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (normally http://localhost:5173).

## 4. Demo flow
1. Select a language and press the microphone.
2. Say something like: "I am a second-year B.Tech student and need scholarship application guidance."
3. The assistant asks for relevant details.
4. Ask a question; the backend searches only the local approved information pack.
5. Generate a service-readiness case file.

## Notes and limitations
- Browser speech recognition is not available in every browser/locale. A text input fallback is included.
- The starter retrieval is TF-IDF keyword retrieval, not a generative RAG model. It is intentionally source-grounded and easy to run. Replace/extend `retrieval.py` with FAISS + embeddings if your team has time and compute.
- Do not enter Aadhaar numbers, bank account numbers, passwords, or other unnecessary sensitive information.
- The generated report is a preparation aid, not an official application, eligibility decision, or approval.
- Do not connect to live government or regulated systems.
