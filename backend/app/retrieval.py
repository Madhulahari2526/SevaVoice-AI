from pathlib import Path
from typing import List, Dict
import re
import fitz
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

KNOWLEDGE_DIR = Path(__file__).resolve().parents[1] / "knowledge"

class ApprovedKnowledge:
    """Small local retrieval index. Every answer is tied to a file and page."""
    def __init__(self):
        self.chunks: List[Dict] = []
        self.vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
        self.matrix = None
        self.reload()

    def reload(self):
        chunks = []
        KNOWLEDGE_DIR.mkdir(parents=True, exist_ok=True)
        for path in KNOWLEDGE_DIR.glob("*"):
            suffix = path.suffix.lower()
            try:
                if path.name == "ADD_APPROVED_DOCUMENTS_HERE.txt":
                    continue
                if suffix == ".pdf":
                    doc = fitz.open(path)
                    for page_no, page in enumerate(doc, start=1):
                        text = page.get_text("text").strip()
                        for part in self._split(text):
                            chunks.append({"text": part, "source": path.name, "page": page_no})
                elif suffix in {".txt", ".md"}:
                    text = path.read_text(encoding="utf-8", errors="ignore")
                    for part in self._split(text):
                        chunks.append({"text": part, "source": path.name, "page": None})
            except Exception as exc:
                print(f"Could not read {path.name}: {exc}")
        self.chunks = chunks
        if chunks:
            self.matrix = self.vectorizer.fit_transform([c["text"] for c in chunks])
        else:
            self.matrix = None

    @staticmethod
    def _split(text: str):
        # Keep chunks short enough for source snippets while retaining context.
        paragraphs = [re.sub(r"\s+", " ", p).strip() for p in re.split(r"\n\s*\n", text)]
        result = []
        for p in paragraphs:
            if not p:
                continue
            if len(p) <= 1100:
                result.append(p)
            else:
                result.extend(p[i:i+900] for i in range(0, len(p), 800))
        return result

    def search(self, query: str, limit: int = 4):
        if not self.chunks or self.matrix is None or not query.strip():
            return []
        q = self.vectorizer.transform([query])
        scores = cosine_similarity(q, self.matrix).ravel()
        ranked = scores.argsort()[::-1][:limit]
        return [
            {**self.chunks[i], "score": float(scores[i])}
            for i in ranked if scores[i] > 0.02
        ]

knowledge = ApprovedKnowledge()
