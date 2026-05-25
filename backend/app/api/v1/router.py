from fastapi import APIRouter
from app.api.v1 import auth, projects, records, ws

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(projects.router, prefix="/projects", tags=["Projects"])
api_router.include_router(records.router, tags=["Records"])
api_router.include_router(ws.router, tags=["Real-time"])
