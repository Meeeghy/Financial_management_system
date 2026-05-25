from typing import Dict, List, Set
import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query, Depends
from jose import JWTError
from app.core.security import decode_token
import logging

logger = logging.getLogger(__name__)

class ConnectionManager:
    def __init__(self):
        # { project_id: [websocket1, websocket2] }
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, project_id: str):
        await websocket.accept()
        if project_id not in self.active_connections:
            self.active_connections[project_id] = []
        self.active_connections[project_id].append(websocket)
        logger.info(f"Client connected to room {project_id}. Total: {len(self.active_connections[project_id])}")

    def disconnect(self, websocket: WebSocket, project_id: str):
        if project_id in self.active_connections:
            self.active_connections[project_id].remove(websocket)
            if not self.active_connections[project_id]:
                del self.active_connections[project_id]
        logger.info(f"Client disconnected from room {project_id}")

    async def broadcast(self, project_id: str, message: dict):
        if project_id in self.active_connections:
            # Create a list of tasks for concurrent sending
            for connection in self.active_connections[project_id]:
                try:
                    await connection.send_json(message)
                except Exception as e:
                    logger.error(f"Error broadcasting to client in room {project_id}: {e}")

manager = ConnectionManager()

router = APIRouter()

@router.websocket("/ws/projects/{project_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    project_id: str,
    token: str = Query(...)
):
    # Validate token
    try:
        payload = decode_token(token)
        user_id = payload.get("sub")
        if not user_id:
            await websocket.close(code=4001) # Unauthorized
            return
    except Exception:
        await websocket.close(code=4001)
        return

    await manager.connect(websocket, project_id)
    try:
        while True:
            # Keep connection alive - we don't expect client messages for now
            data = await websocket.receive_text()
            # Echo or just ignore
    except WebSocketDisconnect:
        manager.disconnect(websocket, project_id)
    except Exception as e:
        logger.error(f"WS Error: {e}")
        manager.disconnect(websocket, project_id)
