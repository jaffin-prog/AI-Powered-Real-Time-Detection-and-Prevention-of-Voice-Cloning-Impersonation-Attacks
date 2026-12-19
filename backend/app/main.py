from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.audio import router as audio_router

app = FastAPI(
    title="VOICEGUARD AI API",
    description="AI-powered voice cloning detection platform",
    version="1.0.0"
)

app.include_router(audio_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "project": "VOICEGUARD AI",
        "status": "running",
        "message": "Voice security backend is operational"
    }

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "ai_model": "not_loaded",
        "gpu_available": False
    }
