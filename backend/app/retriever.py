import json
import math
import re
from collections import Counter
from pathlib import Path
from typing import Optional

from .schemas import LanguageCode, SourceReference

_TOKEN_RE = re.compile(r"[a-zA-Z0-9\u0900-\u097F]+")
_STOP_WORDS = frozenset(
    {
        "the", "is", "are", "a", "an", "in", "on", "for", "of", "to", "and", "or",
        "i", "me", "my", "need", "want", "how", "can", "what", "which", "please",
        "help", "with", "tell", "about", "muje", "mujhe", "hai", "hain", "ka",
        "ki", "ke", "ko", "mein", "se", "chahiye", "banana", "kya", "kaise",
    }
)

DEFAULT_CORPUS_PATH = Path(__file__).resolve().parent.parent / "data" / "knowledge_sources.json"


def _tokenize(text: str) -> list[str]:
    tokens = [tok.lower() for tok in _TOKEN_RE.findall(text or "")]
    return [tok for tok in tokens if len(tok) >= 2 and tok not in _STOP_WORDS]


class LocalKnowledgeRetriever:
    """Lightweight TF-IDF cosine-similarity retriever over curated official metadata."""

    index_type = "tfidf_cosine_local"

    def __init__(self, corpus_path: Path = DEFAULT_CORPUS_PATH):
        self._corpus_path = corpus_path
        self._docs: list[dict] = []
        self._doc_vectors: list[dict[str, float]] = []
        self._doc_norms: list[float] = []
        self._idf: dict[str, float] = {}
        self._load_and_index()

    def _load_and_index(self) -> None:
        if not self._corpus_path.exists():
            return
        raw = json.loads(self._corpus_path.read_text(encoding="utf-8"))
        if not isinstance(raw, list):
            return

        self._docs = raw
        doc_tfs: list[Counter[str]] = []
        df: Counter[str] = Counter()

        for doc in self._docs:
            combined = " ".join(
                [
                    doc.get("title", ""),
                    doc.get("text_en", ""),
                    doc.get("text_hi", ""),
                    " ".join(doc.get("keywords", [])),
                ]
            )
            counts = Counter(_tokenize(combined))
            doc_tfs.append(counts)
            for token in counts:
                df[token] += 1

        total_docs = max(len(self._docs), 1)
        self._idf = {
            token: math.log((1 + total_docs) / (1 + freq)) + 1.0
            for token, freq in df.items()
        }

        self._doc_vectors = []
        self._doc_norms = []
        for counts in doc_tfs:
            vec = {token: count * self._idf[token] for token, count in counts.items()}
            norm = math.sqrt(sum(v * v for v in vec.values())) or 1.0
            self._doc_vectors.append(vec)
            self._doc_norms.append(norm)

    @property
    def document_count(self) -> int:
        return len(self._docs)

    def list_sources(self, language: LanguageCode = "en") -> list[SourceReference]:
        text_key = "text_hi" if language == "hi" else "text_en"
        return [
            SourceReference(
                id=doc["id"],
                title=doc["title"],
                url=doc["url"],
                retrieved_at=doc["retrieved_at"],
                verification_status=doc["verification_status"],
                service_id=doc.get("service_id"),
                excerpt=doc.get(text_key, doc.get("text_en", "")),
                score=1.0,
            )
            for doc in self._docs
        ]

    def retrieve(
        self,
        query: str,
        language: LanguageCode = "en",
        service_id: Optional[str] = None,
        top_k: int = 3,
        min_score: float = 0.08,
    ) -> list[SourceReference]:
        if not self._docs:
            return []

        tokens = _tokenize(query)
        if not tokens and not service_id:
            return []

        q_counts = Counter(tokens)
        q_vec = {
            tok: count * self._idf.get(tok, 0.0)
            for tok, count in q_counts.items()
            if tok in self._idf
        }
        q_norm = math.sqrt(sum(v * v for v in q_vec.values()))

        text_key = "text_hi" if language == "hi" else "text_en"
        scored: list[tuple[float, dict]] = []

        for doc, d_vec, d_norm in zip(self._docs, self._doc_vectors, self._doc_norms):
            doc_service_id = doc.get("service_id")

            # Never leak a different certificate's source when a service is identified
            if service_id and doc_service_id is not None and doc_service_id != service_id:
                continue

            score = 0.0
            if q_norm > 0 and q_vec:
                dot = sum(val * d_vec.get(tok, 0.0) for tok, val in q_vec.items())
                score = dot / (q_norm * d_norm)

            if service_id and doc_service_id == service_id:
                score = max(score + 0.35, 0.35)

            if score >= min_score:
                scored.append((round(min(score, 1.0), 3), doc))

        scored.sort(key=lambda item: item[0], reverse=True)
        return [
            SourceReference(
                id=doc["id"],
                title=doc["title"],
                url=doc["url"],
                retrieved_at=doc["retrieved_at"],
                verification_status=doc["verification_status"],
                service_id=doc.get("service_id"),
                excerpt=doc.get(text_key, doc.get("text_en", "")),
                score=score,
            )
            for score, doc in scored[:top_k]
        ]
