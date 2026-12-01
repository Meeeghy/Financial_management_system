from pydantic import BaseModel, ConfigDict
import uuid
from datetime import datetime
from typing import Optional, List
from app.models.project import ProjectStatus

class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    initial_budget: Optional[float] = None

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(ProjectBase):
    name: Optional[str] = None

class Project(ProjectBase):
    id: uuid.UUID
    status: ProjectStatus
    manager_id: uuid.UUID
    client_code_prefix: str
    worker_code_prefix: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ProjectListItem(BaseModel):
    id: uuid.UUID
    name: str
    status: ProjectStatus
    total_incoming: float = 0.0
    total_outgoing: float = 0.0
    net_balance: float = 0.0
    member_count: int = 0

class ProjectJoin(BaseModel):
    code: str

class ProjectDetail(Project):
    # Codes hidden for non-managers in logic
    client_code_prefix: Optional[str] = None
    worker_code_prefix: Optional[str] = None
    total_incoming: float = 0.0
    total_outgoing: float = 0.0
    net_balance: float = 0.0
