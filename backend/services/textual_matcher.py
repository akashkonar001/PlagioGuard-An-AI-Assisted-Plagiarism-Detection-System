"""
PlagioGuard — Textual matching engine.
Implements n-gram, TF-IDF, and BM25 matching for exact/near-exact detection.
"""

import re
from typing import List, Dict, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity as sklearn_cosine
import numpy as np

try:
    from rank_bm25 import BM25Okapi
except ImportError:
    BM25Okapi = None


# ── N-gram Matching ──────────────────────────────────────────────────

def generate_ngrams(text: str, n: int = 3) -> set:
    """Generate character-level n-grams from text."""
    text = text.lower().strip()
    return {text[i:i + n] for i in range(len(text) - n + 1)}


def ngram_similarity(text1: str, text2: str, n: int = 3) -> float:
    """Compute Jaccard similarity between character n-gram sets."""
    ng1 = generate_ngrams(text1, n)
    ng2 = generate_ngrams(text2, n)
    if not ng1 or not ng2:
        return 0.0
    intersection = ng1 & ng2
    union = ng1 | ng2
    return len(intersection) / len(union)


def word_ngram_similarity(text1: str, text2: str, n: int = 3) -> float:
    """Compute Jaccard similarity using word-level n-grams."""
    words1 = text1.lower().split()
    words2 = text2.lower().split()

    if len(words1) < n or len(words2) < n:
        return 0.0

    ng1 = {tuple(words1[i:i + n]) for i in range(len(words1) - n + 1)}
    ng2 = {tuple(words2[i:i + n]) for i in range(len(words2) - n + 1)}

    intersection = ng1 & ng2
    union = ng1 | ng2
    return len(intersection) / len(union) if union else 0.0


# ── TF-IDF Matching ──────────────────────────────────────────────────

def tfidf_similarity_matrix(sentences: List[str], reference_sentences: List[str]) -> np.ndarray:
    """
    Compute TF-IDF cosine similarity between input sentences and reference sentences.
    Returns a matrix of shape (len(sentences), len(reference_sentences)).
    """
    if not sentences or not reference_sentences:
        return np.array([])

    all_texts = sentences + reference_sentences
    vectorizer = TfidfVectorizer(
        stop_words="english",
        min_df=1,
        max_df=0.95,
        ngram_range=(1, 2),
    )

    try:
        tfidf_matrix = vectorizer.fit_transform(all_texts)
    except ValueError:
        return np.zeros((len(sentences), len(reference_sentences)))

    input_vectors = tfidf_matrix[: len(sentences)]
    ref_vectors = tfidf_matrix[len(sentences) :]

    return sklearn_cosine(input_vectors, ref_vectors)


# ── BM25 Matching ────────────────────────────────────────────────────

def bm25_rank(query_sentence: str, reference_sentences: List[str]) -> List[Tuple[int, float]]:
    """
    Rank reference sentences by BM25 relevance to the query.
    Returns list of (index, score) sorted descending.
    """
    if BM25Okapi is None or not reference_sentences:
        return []

    tokenized_refs = [s.lower().split() for s in reference_sentences]
    bm25 = BM25Okapi(tokenized_refs)
    scores = bm25.get_scores(query_sentence.lower().split())

    ranked = sorted(enumerate(scores), key=lambda x: x[1], reverse=True)
    return [(idx, score) for idx, score in ranked if score > 0]


# ── Combined Textual Matching ────────────────────────────────────────

def find_textual_matches(
    input_sentences: List[str],
    reference_sentences: List[str],
    ngram_threshold: float = 0.4,
    tfidf_threshold: float = 0.5,
) -> List[Dict]:
    """
    Find textual matches between input and reference sentences.
    Uses n-gram + TF-IDF for dual-signal matching.
    """
    matches: List[Dict] = []

    if not input_sentences or not reference_sentences:
        return matches

    # TF-IDF matrix
    sim_matrix = tfidf_similarity_matrix(input_sentences, reference_sentences)

    for i, sent in enumerate(input_sentences):
        best_score = 0.0
        best_ref_idx = -1
        best_type = "near-exact"

        for j, ref in enumerate(reference_sentences):
            # Character n-gram similarity
            char_sim = ngram_similarity(sent, ref, n=4)
            # Word n-gram similarity
            word_sim = word_ngram_similarity(sent, ref, n=3)
            # TF-IDF similarity
            tfidf_sim = float(sim_matrix[i, j]) if sim_matrix.size > 0 else 0.0

            # Combined score (weighted)
            combined = 0.35 * char_sim + 0.25 * word_sim + 0.40 * tfidf_sim

            if combined > best_score:
                best_score = combined
                best_ref_idx = j

                # Determine match type
                if char_sim > 0.85 and tfidf_sim > 0.90:
                    best_type = "exact"
                elif combined > ngram_threshold:
                    best_type = "near-exact"

        # Only include if above threshold
        min_threshold = min(ngram_threshold, tfidf_threshold) * 0.8
        if best_score >= min_threshold and best_ref_idx >= 0:
            similarity_pct = round(best_score * 100, 1)
            # Cap at 100
            similarity_pct = min(similarity_pct, 100.0)

            matches.append({
                "source_text": sent,
                "matched_text": reference_sentences[best_ref_idx],
                "similarity": similarity_pct,
                "match_type": best_type,
                "source_index": best_ref_idx,
            })

    return matches
