import uuid
from datetime import datetime, date
from sqlalchemy import String, DateTime, Enum, ForeignKey, Numeric, Date
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base
import enum

class RecordType(str, enum.Enum):
    INCOMING = "incoming"
    OUTGOING = "outgoing"

class Record(Base):
    __tablename__ = "records"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id"), nullable=False)
    added_by: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), nullable=False)
    type: Mapped[RecordType] = mapped_column(Enum(RecordType), nullable=False)
    item_name: Mapped[str] = mapped_column(String, nullable=False)
    amount: Mapped[float] = mapped_column(Numeric(12, 2), nullable=False)
    notes: Mapped[str] = mapped_column(String, nullable=True)
    receipt_url: Mapped[str] = mapped_column(String, nullable=True)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    added_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self) -> str:
        return f"<Record(id={self.id}, project_id={self.project_id}, type={self.type}, amount={self.amount})>"
