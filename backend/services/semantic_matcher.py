"""
PlagioGuard — Semantic similarity engine.
Uses Sentence-BERT embeddings and cosine similarity to detect paraphrased content.

Note: On first run, the model (~90 MB) will be downloaded automatically.
For environments without internet, a lightweight fallback using TF-IDF is provided.
"""

from typing import List, Dict, Optional
import numpy as np

# Lazy-load the model to avoid slow startup
_model = None
_model_failed = False


def _get_model():
    """Load Sentence-BERT model on first use."""
    global _model, _model_failed
    if _model is not None:
        return _model
    if _model_failed:
        return None

    try:
        from sentence_transformers import SentenceTransformer
        _model = SentenceTransformer("all-MiniLM-L6-v2")
        return _model
    except Exception:
        _model_failed = True
        return None


def compute_embeddings(sentences: List[str]) -> Optional[np.ndarray]:
    """Compute Sentence-BERT embeddings for a list of sentences."""
    model = _get_model()
    if model is None:
        return None
    return model.encode(sentences, show_progress_bar=False, convert_to_numpy=True)


def cosine_similarity_matrix(embeddings_a: np.ndarray, embeddings_b: np.ndarray) -> np.ndarray:
    """Compute cosine similarity between two sets of embeddings."""
    # Normalize
    norm_a = embeddings_a / (np.linalg.norm(embeddings_a, axis=1, keepdims=True) + 1e-9)
    norm_b = embeddings_b / (np.linalg.norm(embeddings_b, axis=1, keepdims=True) + 1e-9)
    return np.dot(norm_a, norm_b.T)


def find_semantic_matches(
    input_sentences: List[str],
    reference_sentences: List[str],
    threshold: float = 0.65,
    exclude_indices: Optional[set] = None,
) -> List[Dict]:
    """
    Find semantically similar passages between input and reference sentences.
    Uses Sentence-BERT when available, falls back to TF-IDF.

    Args:
        input_sentences: Sentences from the submitted document.
        reference_sentences: Sentences from reference documents.
        threshold: Minimum cosine similarity to flag as a match.
        exclude_indices: Input sentence indices already matched textually (to avoid duplicates).

    Returns:
        List of match dicts with source_text, matched_text, similarity, match_type.
    """
    if not input_sentences or not reference_sentences:
        return []

    if exclude_indices is None:
        exclude_indices = set()

    matches: List[Dict] = []

    # Try Sentence-BERT first
    input_emb = compute_embeddings(input_sentences)
    ref_emb = compute_embeddings(reference_sentences)

    if input_emb is not None and ref_emb is not None:
        sim_matrix = cosine_similarity_matrix(input_emb, ref_emb)
    else:
        # Fallback: use TF-IDF cosine similarity
        from services.textual_matcher import tfidf_similarity_matrix
        sim_matrix = tfidf_similarity_matrix(input_sentences, reference_sentences)
        if sim_matrix.size == 0:
            return []
        # Adjust threshold for TF-IDF (it tends to give lower scores)
        threshold = threshold * 0.75

    for i, sent in enumerate(input_sentences):
        if i in exclude_indices:
            continue

        best_j = int(np.argmax(sim_matrix[i]))
        best_score = float(sim_matrix[i, best_j])

        if best_score >= threshold:
            matches.append({
                "source_text": sent,
                "matched_text": reference_sentences[best_j],
                "similarity": round(best_score * 100, 1),
                "match_type": "semantic",
                "source_index": best_j,
            })

    return matches
