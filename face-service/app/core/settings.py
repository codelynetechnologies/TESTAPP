from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    face_service_port: int = 8000
    similarity_threshold: float = 0.45
    registry_file_path: str = "face_registry.json"
    insightface_model_name: str = "buffalo_l"
    insightface_ctx_id: int = -1
    insightface_det_size: int = 640

    class Config:
        env_file = ".env"


settings = Settings()
