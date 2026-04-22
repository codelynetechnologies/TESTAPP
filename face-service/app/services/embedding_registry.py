import json
import threading
from pathlib import Path

import numpy as np


class EmbeddingRegistry:
    """
    Lightweight local registry for employee embeddings.
    Stores normalized vectors for faster cosine matching.
    """

    def __init__(self, file_path: str):
        self._file_path = Path(file_path)
        self._lock = threading.Lock()
        self._embeddings: dict[int, np.ndarray] = {}
        self._load_from_disk()

    def _load_from_disk(self) -> None:
        if not self._file_path.exists():
            return
        data = json.loads(self._file_path.read_text(encoding="utf-8"))
        for item in data:
            employee_id = int(item["employee_id"])
            vector = np.asarray(item["embedding"], dtype=np.float32)
            self._embeddings[employee_id] = vector

    def _save_to_disk(self) -> None:
        payload = [
            {"employee_id": employee_id, "embedding": vector.tolist()}
            for employee_id, vector in self._embeddings.items()
        ]
        self._file_path.write_text(json.dumps(payload), encoding="utf-8")

    def upsert(self, employee_id: int, embedding: np.ndarray) -> None:
        with self._lock:
            self._embeddings[employee_id] = embedding
            self._save_to_disk()

    def snapshot(self) -> tuple[list[int], np.ndarray]:
        with self._lock:
            if not self._embeddings:
                return [], np.empty((0,), dtype=np.float32)
            employee_ids = list(self._embeddings.keys())
            matrix = np.stack([self._embeddings[emp_id] for emp_id in employee_ids]).astype(np.float32)
            return employee_ids, matrix
