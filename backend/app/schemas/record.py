from pydantic import BaseModel, ConfigDict
import uuid
from datetime import datetime, date as date_type
from typing import Optional
from app.models.record import RecordType

class RecordBase(BaseModel):
    type: RecordType
    item_name: str
    amount: float
    notes: Optional[str] = None
    date: date_type

class RecordCreate(RecordBase):
    receipt_url: Optional[str] = None

class RecordUpdate(BaseModel):
    item_name: Optional[str] = None
    amount: Optional[float] = None
    notes: Optional[str] = None
    date: Optional[date_type] = None
    receipt_url: Optional[str] = None

class Record(RecordBase):
    id: uuid.UUID
    project_id: uuid.UUID
    added_by: uuid.UUID
    receipt_url: Optional[str] = None
    added_at: datetime
    updated_at: datetime
    
    # Extra fields for response
    added_by_name: Optional[str] = None
    is_new: bool = False

    model_config = ConfigDict(from_attributes=True)
