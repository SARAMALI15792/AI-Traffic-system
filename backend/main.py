from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
import sys

# Add backend directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from config import config
from models.database import init_db
from api.routes import owners, detection, violations, auth, chat

app = FastAPI(
    title="AI Traffic Violation Detection API",
    description="Backend API for automatically detecting traffic violations.",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure upload directory exists and serve it
os.makedirs(config.settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=config.settings.UPLOAD_DIR), name="uploads")

@app.on_event("startup")
async def startup_event():
    init_db()

# Register Routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(owners.router, prefix="/api/owners", tags=["Owners"])
app.include_router(detection.router, prefix="/api/detect", tags=["Detection"])
app.include_router(violations.router, prefix="/api/violations", tags=["Violations"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])

@app.get("/")
async def root():
    return {
        "status": "online",
        "message": "AI Traffic Violation Detection System API is running",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
