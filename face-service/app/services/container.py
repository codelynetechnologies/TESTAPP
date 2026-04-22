from functools import lru_cache

from app.services.face_engine import FaceEngine


class UnavailableFaceEngine:
    def __init__(self, reason: str):
        self.reason = reason

    def _raise(self) -> None:
        raise RuntimeError(self.reason)

    def extract_embedding(self, image_base64: str):  # noqa: ARG002
        self._raise()

    def match_embedding(self, probe_embedding, candidate_embeddings):  # noqa: ANN001, ANN201, ARG002
        self._raise()

    def register_face(self, employee_id: int, image_base64: str):  # noqa: ARG002
        self._raise()

    def recognize_face(self, image_base64: str):  # noqa: ARG002
        self._raise()


@lru_cache(maxsize=1)
def get_face_engine() -> FaceEngine | UnavailableFaceEngine:
    try:
        return FaceEngine()
    except Exception as error:
        return UnavailableFaceEngine(str(error))
