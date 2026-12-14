"""
PlagioGuard — AI-Powered Plagiarism Checker Backend
FastAPI application for document processing and plagiarism analysis.
"""

import os
import sys

# Add backend dir to path so services can be imported
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import uvicorn

from services.text_processor import extract_text, split_into_sentences
from services.textual_matcher import find_textual_matches
from services.semantic_matcher import find_semantic_matches

app = FastAPI(
    title="PlagioGuard API",
    description="AI-Powered Plagiarism Checker: Hybrid Textual & Semantic Similarity Detection",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# category -> document name -> sentences
reference_store: dict[str, dict[str, List[str]]] = {}

# Stricter profiles flag closer paraphrases. Looser profiles ignore short boilerplate.
CATEGORY_PROFILES = {
    "research": {"ngram_threshold": 0.32, "tfidf_threshold": 0.40, "semantic_threshold": 0.60},
    "theses": {"ngram_threshold": 0.30, "tfidf_threshold": 0.38, "semantic_threshold": 0.58},
    "assignments": {"ngram_threshold": 0.35, "tfidf_threshold": 0.45, "semantic_threshold": 0.65},
    "patents": {"ngram_threshold": 0.28, "tfidf_threshold": 0.36, "semantic_threshold": 0.55},
    "blogs": {"ngram_threshold": 0.40, "tfidf_threshold": 0.50, "semantic_threshold": 0.68},
    "memos": {"ngram_threshold": 0.45, "tfidf_threshold": 0.52, "semantic_threshold": 0.72},
}
DEFAULT_PROFILE = {"ngram_threshold": 0.35, "tfidf_threshold": 0.45, "semantic_threshold": 0.65}


def _bucket(category: Optional[str]) -> str:
    key = (category or "general").strip().lower()
    return key or "general"


# ── Models ──────────────────────────────────────────────────────────
class MatchDetail(BaseModel):
    source_text: str
    matched_text: str
    similarity: float
    match_type: str          # exact | near-exact | semantic
    source: str


class PlagiarismResponse(BaseModel):
    overall_score: float
    exact_match_percent: float
    semantic_match_percent: float
    original_percent: float
    matches: list[MatchDetail]
    total_sentences: int
    flagged_sentences: int


# ── Routes ──────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {
        "status": "ok",
        "service": "PlagioGuard API v0.2.0",
        "reference_docs": sum(len(docs) for docs in reference_store.values()),
    }


@app.post("/api/reference")
async def upload_reference(
    file: UploadFile = File(...),
    category: Optional[str] = Form(None),
):
    """Upload a reference document for one document type."""
    content = await file.read()
    text = extract_text(file.filename or "unknown.txt", content)
    sentences = split_into_sentences(text)
    bucket = _bucket(category)
    library = reference_store.setdefault(bucket, {})
    doc_name = file.filename or f"Reference {len(library) + 1}"
    library[doc_name] = sentences
    return {
        "status": "ok",
        "category": bucket,
        "document": doc_name,
        "sentences_extracted": len(sentences),
    }


@app.get("/api/references")
def list_references(category: Optional[str] = None):
    """List reference documents for one document type."""
    library = reference_store.get(_bucket(category), {})
    return {
        "documents": [
            {"name": name, "sentences": len(sents)}
            for name, sents in library.items()
        ]
    }


@app.delete("/api/references")
def clear_references(category: Optional[str] = None):
    """Clear reference documents for one document type."""
    reference_store.pop(_bucket(category), None)
    return {"status": "cleared", "category": _bucket(category)}


@app.post("/api/check", response_model=PlagiarismResponse)
async def check_plagiarism(
    file: Optional[UploadFile] = File(None),
    text: Optional[str] = Form(None),
    category: Optional[str] = Form(None),
):
    """
    Accept a file upload or raw text and return plagiarism analysis results.
    Compares against all uploaded reference documents.
    """
    # 1. Extract text from input
    if file and file.filename:
        content = await file.read()
        input_text = extract_text(file.filename, content)
    elif text:
        input_text = text
    else:
        return PlagiarismResponse(
            overall_score=0, exact_match_percent=0, semantic_match_percent=0,
            original_percent=100, matches=[], total_sentences=0, flagged_sentences=0,
        )

    # 2. Split into sentences
    input_sentences = split_into_sentences(input_text)
    total_sentences = len(input_sentences)

    if total_sentences == 0:
        return PlagiarismResponse(
            overall_score=0, exact_match_percent=0, semantic_match_percent=0,
            original_percent=100, matches=[], total_sentences=0, flagged_sentences=0,
        )

    # 3. Gather all reference sentences with source labels
    all_ref_sentences: List[str] = []
    ref_source_map: List[str] = []  # maps index -> source document name
    library = reference_store.get(_bucket(category), {})
    profile = CATEGORY_PROFILES.get(_bucket(category), DEFAULT_PROFILE)

    for doc_name, sents in library.items():
        for s in sents:
            all_ref_sentences.append(s)
            ref_source_map.append(doc_name)

    if not all_ref_sentences:
        # No reference documents — return zero similarity
        return PlagiarismResponse(
            overall_score=0, exact_match_percent=0, semantic_match_percent=0,
            original_percent=100, matches=[], total_sentences=total_sentences,
            flagged_sentences=0,
        )

    # 4. Run textual matching (n-gram + TF-IDF)
    textual_matches = find_textual_matches(
        input_sentences, all_ref_sentences,
        ngram_threshold=profile["ngram_threshold"],
        tfidf_threshold=profile["tfidf_threshold"],
    )

    # 5. Run semantic matching (Sentence-BERT)
    textual_input_indices = set()
    for m in textual_matches:
        idx = input_sentences.index(m["source_text"]) if m["source_text"] in input_sentences else -1
        if idx >= 0:
            textual_input_indices.add(idx)

    semantic_matches = find_semantic_matches(
        input_sentences, all_ref_sentences,
        threshold=profile["semantic_threshold"],
        exclude_indices=textual_input_indices,
    )

    # 6. Merge and build response
    all_matches: List[MatchDetail] = []

    for m in textual_matches:
        src_idx = m.get("source_index", 0)
        source_name = ref_source_map[src_idx] if src_idx < len(ref_source_map) else "Unknown"
        all_matches.append(MatchDetail(
            source_text=m["source_text"],
            matched_text=m["matched_text"],
            similarity=m["similarity"],
            match_type=m["match_type"],
            source=source_name,
        ))

    for m in semantic_matches:
        src_idx = m.get("source_index", 0)
        source_name = ref_source_map[src_idx] if src_idx < len(ref_source_map) else "Unknown"
        all_matches.append(MatchDetail(
            source_text=m["source_text"],
            matched_text=m["matched_text"],
            similarity=m["similarity"],
            match_type=m["match_type"],
            source=source_name,
        ))

    # Sort by similarity descending
    all_matches.sort(key=lambda x: x.similarity, reverse=True)

    # 7. Compute scores
    flagged = len(all_matches)
    exact_count = sum(1 for m in all_matches if m.match_type == "exact")
    near_count = sum(1 for m in all_matches if m.match_type == "near-exact")
    semantic_count = sum(1 for m in all_matches if m.match_type == "semantic")

    exact_pct = round((exact_count + near_count) / total_sentences * 100, 1) if total_sentences else 0
    semantic_pct = round(semantic_count / total_sentences * 100, 1) if total_sentences else 0
    overall = round(exact_pct + semantic_pct, 1)
    original_pct = round(max(0, 100 - overall), 1)

    return PlagiarismResponse(
        overall_score=overall,
        exact_match_percent=exact_pct,
        semantic_match_percent=semantic_pct,
        original_percent=original_pct,
        matches=all_matches,
        total_sentences=total_sentences,
        flagged_sentences=flagged,
    )


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
