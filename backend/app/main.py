import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.api.v1.router import api_router
import os

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="FinanceTracker API",
    version="1.0.0",
    description="Backend API for the FinanceTracker application"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173", 
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Router
app.include_router(api_router, prefix="/api/v1")

# Create uploads dir if not exists
if not os.path.exists("uploads"):
    os.makedirs("uploads")

# Serve uploads locally
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.get("/", tags=["Health"])
async def health_check():
    return {
        "status": "ok",
        "version": "1.0.0",
        "app": "FinanceTracker API"
    }

@app.on_event("startup")
async def startup_event():
    logger.info("FinanceTracker API is starting up...")
