from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
from .retrieval import knowledge

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Keep your existing API routes below this section.
class AskRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    language: str = "en-IN"

class StudentDetails(BaseModel):
    name: Optional[str] = None
    course: Optional[str] = None
    year: Optional[str] = None
    scholarship_name: Optional[str] = None
    state: Optional[str] = None
    documents_available: list[str] = []

class CaseRequest(BaseModel):
    details: StudentDetails
    conversation_summary: str = ""

@app.get("/health")
def health():
    return {"status": "ok", "knowledge_documents_loaded": len(knowledge.chunks)}

@app.post("/reload-knowledge")
def reload_knowledge():
    knowledge.reload()
    return {"chunks_loaded": len(knowledge.chunks)}

@app.post("/ask")
def ask(req: AskRequest):
    results = knowledge.search(req.message)
    if not results:
        return {
            "answer": (
                "I couldn't find supporting information in the organizer-approved "
                "information pack. I won't guess. Please add the approved document "
                "or contact the relevant service office for clarification."
            ),
            "sources": [],
            "supported": False,
        }

    # Retrieval-only response: show source passages rather than inventing rules.
    passages = []
    sources = []
    for item in results:
        location = f"page {item['page']}" if item.get("page") else "text file"
        passages.append(f"• {item['text']}")
        sources.append({
            "file": item["source"],
            "page": item.get("page"),
            "location": location,
            "score": round(item["score"], 3),
            "snippet": item["text"][:450],
        })
    answer = (
        "I found the following relevant information in the approved pack. "
        "Please review the cited source before relying on it:\n\n" + "\n\n".join(passages)
        + "\n\nI can help organize the next steps, but I cannot decide official eligibility."
    )
    return {"answer": answer, "sources": sources, "supported": True}

@app.post("/case-file")
def create_case(req: CaseRequest):
    d = req.details
    fields = {
        "Course": d.course,
        "Year of study": d.year,
        "Scholarship name": d.scholarship_name,
        "State": d.state,
    }
    missing = [label for label, value in fields.items() if not value or not value.strip()]
    return {
        "case_id": "SV-DEMO-001",
        "service": "Student scholarship application guidance",
        "student_details": {
            "name": d.name,
            "course": d.course,
            "year": d.year,
            "scholarship_name": d.scholarship_name,
            "state": d.state,
        },
        "missing_information": missing,
        "documents_available": d.documents_available,
        "document_checklist": (
            "Document requirements must be populated from the approved information pack. "
            "No official checklist is assumed by this prototype."
        ),
        "relevant_pathway": "Retrieve and confirm the pathway from approved source material.",
        "recommended_next_action": (
            "Resolve the missing information, review cited requirements, and prepare "
            "a mock application summary. Contact the official service channel for confirmation."
        ),
        "authority_notice": (
            "Preparation aid only. This is not an official application, eligibility decision, "
            "sanction, or approval."
        ),
    }
