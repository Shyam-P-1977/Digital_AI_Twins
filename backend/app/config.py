from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "ClimateTwin India API"
    app_version: str = "1.0.0"
    mongodb_url: str = "mongodb://localhost:27017"
    database_name: str = "climatetwin_india"
    cors_origins: str = "http://localhost:5173,http://localhost:3000,https://*.vercel.app"
    model_dir: str = "app/data/models"

    class Config:
        env_file = ".env"


settings = Settings()
