from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.ai.pipeline import pipeline
from app.config import settings
from app.database import close_db, connect_db
from app.routes.climate import router as climate_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    pipeline.load_or_train()
    yield
    await close_db()

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="AI-Powered Digital Twin of India's Climate — Bharatiya Antariksh Hackathon 2026",
    lifespan=lifespan,
)

origins = [o.strip() for o in settings.cors_origins.split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(climate_router)

@app.get("/")
async def root():
    return {"name": "ClimateTwin India", "tagline": "AI-Powered Digital Twin of India's Climate", "version": settings.app_version}

@app.get("/health")
async def health():
    return {"status": "healthy"}
