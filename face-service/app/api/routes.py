from fastapi import APIRouter, Depends, HTTPException

from app.schemas.face import (
    CompareEmbeddingsRequest,
    CompareEmbeddingsResponse,
    ExtractEmbeddingRequest,
    ExtractEmbeddingResponse,
    RecognizeFaceRequest,
    RecognizeFaceResponse,
    RegisterFaceRequest,
    RegisterFaceResponse,
)
from app.services.container import get_face_engine
from app.services.face_engine import FaceEngine

router = APIRouter()


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "face-service"}


@router.post("/register-face", response_model=RegisterFaceResponse)
def register_face(
    payload: RegisterFaceRequest,
    face_engine: FaceEngine = Depends(get_face_engine),
) -> RegisterFaceResponse:
    try:
        result = face_engine.register_face(payload.employee_id, payload.image_base64)
        return RegisterFaceResponse(**result)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error


@router.post("/recognize-face", response_model=RecognizeFaceResponse)
def recognize_face(
    payload: RecognizeFaceRequest,
    face_engine: FaceEngine = Depends(get_face_engine),
) -> RecognizeFaceResponse:
    try:
        result = face_engine.recognize_face(payload.image_base64)
        return RecognizeFaceResponse(**result)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error


# Compatibility endpoints for backend integration.
@router.post("/face/extract", response_model=ExtractEmbeddingResponse)
def extract_embedding(
    payload: ExtractEmbeddingRequest,
    face_engine: FaceEngine = Depends(get_face_engine),
) -> ExtractEmbeddingResponse:
    try:
        result = face_engine.extract_embedding(payload.image_base64)
        return ExtractEmbeddingResponse(**result)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error


@router.post("/face/compare", response_model=CompareEmbeddingsResponse)
def compare_embeddings(
    payload: CompareEmbeddingsRequest,
    face_engine: FaceEngine = Depends(get_face_engine),
) -> CompareEmbeddingsResponse:
    try:
        result = face_engine.match_embedding(
            probe_embedding=payload.probe_embedding,
            candidate_embeddings=payload.candidate_embeddings,
        )
        return CompareEmbeddingsResponse(**result)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
