from pydantic import BaseModel, Field


class RegisterFaceRequest(BaseModel):
    employee_id: int = Field(..., gt=0)
    image_base64: str = Field(..., description="Base64-encoded image")


class RegisterFaceResponse(BaseModel):
    employee_id: int
    confidence: float
    embedding_size: int


class RecognizeFaceRequest(BaseModel):
    image_base64: str = Field(..., description="Base64-encoded image")


class RecognizeFaceResponse(BaseModel):
    employee_id: int | None
    confidence: float
    matched: bool


class ExtractEmbeddingRequest(BaseModel):
    image_base64: str = Field(..., description="Base64-encoded image")


class ExtractEmbeddingResponse(BaseModel):
    embedding: list[float]
    confidence: float
    model_name: str


class CompareEmbeddingsRequest(BaseModel):
    probe_embedding: list[float]
    candidate_embeddings: list[list[float]]


class CompareEmbeddingsResponse(BaseModel):
    match_index: int | None
    best_score: float
    is_match: bool
