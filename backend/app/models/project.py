import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, Enum, ForeignKey, Numeric
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base
import enum

class ProjectStatus(str, enum.Enum):
    ACTIVE = "active"
    LOCKED = "locked"

class Project(Base):
    __tablename__ = "projects"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String, nullable=False)
    description: Mapped[str] = mapped_column(String, nullable=True)
    status: Mapped[ProjectStatus] = mapped_column(Enum(ProjectStatus), default=ProjectStatus.ACTIVE)
    manager_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), nullable=False)
    client_code: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    worker_code: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    client_code_prefix: Mapped[str] = mapped_column(String, nullable=False)
    worker_code_prefix: Mapped[str] = mapped_column(String, nullable=False)
    initial_budget: Mapped[float] = mapped_column(Numeric(12, 2), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self) -> str:
        return f"<Project(id={self.id}, name={self.name}, status={self.status})>"
