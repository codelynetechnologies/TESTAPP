import base64
from typing import Any

import cv2
import numpy as np

from app.core.settings import settings
from app.services.embedding_registry import EmbeddingRegistry


class FaceEngine:
    """
    InsightFace wrapper optimized for API usage:
    - Model loaded once at startup
    - Embeddings normalized for dot-product cosine similarity
    - Vectorized recognition over registered embeddings
    """

    def __init__(self) -> None:
        self._insightface_available = False
        self._model_name = settings.insightface_model_name

        try:
            from insightface.app import FaceAnalysis
            self._analyzer = FaceAnalysis(name=settings.insightface_model_name)
            self._analyzer.prepare(
                ctx_id=settings.insightface_ctx_id,
                det_size=(settings.insightface_det_size, settings.insightface_det_size),
            )
            self._insightface_available = True
        except Exception:
            self._analyzer = None
            self._model_name = "fallback-opencv"

        self._fallback_face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
        )
        self._registry = EmbeddingRegistry(settings.registry_file_path)

    @staticmethod
    def _decode_base64_image(image_base64: str) -> np.ndarray:
        clean_base64 = image_base64.split(",")[-1]
        image_bytes = base64.b64decode(clean_base64)
        np_buffer = np.frombuffer(image_bytes, dtype=np.uint8)
        image = cv2.imdecode(np_buffer, cv2.IMREAD_COLOR)
        if image is None:
            raise ValueError("Invalid image input.")
        return image

    @staticmethod
    def _normalize_embedding(embedding: np.ndarray) -> np.ndarray:
        norm = np.linalg.norm(embedding)
        if norm == 0:
            raise ValueError("Invalid embedding norm.")
        return (embedding / norm).astype(np.float32)

    def extract_embedding(self, image_base64: str) -> dict[str, Any]:
        image = self._decode_base64_image(image_base64)
        if self._insightface_available:
            faces = self._analyzer.get(image)
            if not faces:
                raise ValueError("No face detected.")

            # Pick the highest-confidence detection for stable single-face workflows.
            best_face = max(faces, key=lambda face: float(getattr(face, "det_score", 0.0)))
            raw_embedding = np.asarray(best_face.embedding, dtype=np.float32)
            normalized_embedding = self._normalize_embedding(raw_embedding)
            confidence = float(getattr(best_face, "det_score", 0.0))
        else:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            detections = self._fallback_face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5)
            if len(detections) == 0:
                raise ValueError("No face detected.")

            x, y, w, h = max(detections, key=lambda box: int(box[2]) * int(box[3]))
            face_crop = gray[y : y + h, x : x + w]
            resized = cv2.resize(face_crop, (32, 32), interpolation=cv2.INTER_AREA)
            raw_embedding = resized.astype(np.float32).flatten()
            normalized_embedding = self._normalize_embedding(raw_embedding)
            confidence = 0.60

        return {
            "embedding": normalized_embedding.tolist(),
            "confidence": confidence,
            "model_name": self._model_name,
        }

    def match_embedding(
        self, probe_embedding: list[float], candidate_embeddings: list[list[float]]
    ) -> dict[str, Any]:
        if not candidate_embeddings:
            return {"match_index": None, "best_score": 0.0, "is_match": False}

        probe_vector = self._normalize_embedding(np.asarray(probe_embedding, dtype=np.float32))
        candidate_matrix = np.asarray(candidate_embeddings, dtype=np.float32)
        candidate_norms = np.linalg.norm(candidate_matrix, axis=1, keepdims=True)
        candidate_norms[candidate_norms == 0] = 1e-12
        candidate_matrix = candidate_matrix / candidate_norms
        scores = candidate_matrix @ probe_vector

        best_index = int(np.argmax(scores))
        best_score = float(scores[best_index])
        return {
            "match_index": best_index,
            "best_score": best_score,
            "is_match": best_score >= settings.similarity_threshold,
        }

    def register_face(self, employee_id: int, image_base64: str) -> dict[str, Any]:
        extract_result = self.extract_embedding(image_base64)
        embedding = np.asarray(extract_result["embedding"], dtype=np.float32)
        self._registry.upsert(employee_id, embedding)
        return {
            "employee_id": employee_id,
            "confidence": extract_result["confidence"],
            "embedding_size": int(embedding.shape[0]),
        }

    def recognize_face(self, image_base64: str) -> dict[str, Any]:
        extract_result = self.extract_embedding(image_base64)
        probe_embedding = np.asarray(extract_result["embedding"], dtype=np.float32)
        employee_ids, candidate_matrix = self._registry.snapshot()

        if len(employee_ids) == 0:
            return {"employee_id": None, "confidence": 0.0, "matched": False}

        scores = candidate_matrix @ probe_embedding
        best_index = int(np.argmax(scores))
        best_score = float(scores[best_index])
        matched = best_score >= settings.similarity_threshold

        return {
            "employee_id": employee_ids[best_index] if matched else None,
            "confidence": best_score,
            "matched": matched,
        }
