from fastapi import FastAPI
from app.api.routes import router
from app.services.container import get_face_engine

app = FastAPI(title="Face Recognition Service", version="1.0.0")
app.include_router(router, prefix="/api")


@app.on_event("startup")
def warmup_model() -> None:
    # Load model on startup to avoid first-request latency spike.
    get_face_engine()
