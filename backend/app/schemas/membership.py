from pydantic import BaseModel, ConfigDict
import uuid
from datetime import datetime
from app.models.membership import MembershipRole

class MembershipBase(BaseModel):
    project_id: uuid.UUID
    user_id: uuid.UUID
    role: MembershipRole

class Membership(MembershipBase):
    id: uuid.UUID
    is_blocked: bool
    joined_at: datetime

    model_config = ConfigDict(from_attributes=True)

class MemberInfo(BaseModel):
    user_id: uuid.UUID
    full_name: str
    role: MembershipRole
    is_blocked: bool
    joined_at: datetime
    # last_seen: Optional[datetime] = None # Step 5
