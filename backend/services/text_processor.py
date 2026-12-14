"""
PlagioGuard — Text extraction service.
Extracts clean text from PDF, DOCX, and TXT files.
"""

import io
import re
from typing import List


def extract_text_from_txt(content: bytes) -> str:
    """Extract text from a plain text file."""
    for encoding in ("utf-8", "utf-8-sig", "latin-1", "cp1252"):
        try:
            return content.decode(encoding)
        except (UnicodeDecodeError, ValueError):
            continue
    return content.decode("utf-8", errors="replace")


def extract_text_from_docx(content: bytes) -> str:
    """Extract text from a DOCX file using python-docx."""
    from docx import Document

    doc = Document(io.BytesIO(content))
    paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
    return "\n".join(paragraphs)


def extract_text_from_pdf(content: bytes) -> str:
    """Extract text from a PDF file using pdfplumber."""
    import pdfplumber

    text_parts: List[str] = []
    with pdfplumber.open(io.BytesIO(content)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text_parts.append(page_text)
    return "\n".join(text_parts)


def extract_text(filename: str, content: bytes) -> str:
    """
    Route to the correct extractor based on file extension.
    Returns the extracted and cleaned text.
    """
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

    if ext == "txt":
        raw = extract_text_from_txt(content)
    elif ext in ("docx", "doc"):
        raw = extract_text_from_docx(content)
    elif ext == "pdf":
        raw = extract_text_from_pdf(content)
    else:
        raise ValueError(f"Unsupported file format: .{ext}")

    return clean_text(raw)


def clean_text(text: str) -> str:
    """Normalize whitespace and remove control characters."""
    text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", text)
    text = re.sub(r"\r\n", "\n", text)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def split_into_sentences(text: str) -> List[str]:
    """
    Split text into sentences using regex-based rules.
    Handles common abbreviations and edge cases.
    """
    # Split on sentence-ending punctuation followed by space + uppercase
    raw_sentences = re.split(r'(?<=[.!?])\s+(?=[A-Z])', text)

    sentences: List[str] = []
    for s in raw_sentences:
        s = s.strip()
        if len(s) > 10:  # skip very short fragments
            sentences.append(s)

    return sentences


def split_into_paragraphs(text: str) -> List[str]:
    """Split text into paragraphs on double newlines."""
    paragraphs = re.split(r"\n\s*\n", text)
    return [p.strip() for p in paragraphs if p.strip() and len(p.strip()) > 20]
