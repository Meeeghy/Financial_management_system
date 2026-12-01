from typing import Annotated, List, Optional
import uuid
import os
from datetime import datetime, timedelta, date
from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete, func, and_

from app.database import get_db
from app.models.user import User, UserRole
from app.models.project import Project, ProjectStatus
from app.models.membership import ProjectMembership
from app.models.record import Record, RecordType
from app.schemas.record import RecordCreate, RecordUpdate, Record as RecordSchema
from app.core.dependencies import get_current_user
from app.core.firebase import get_bucket
from app.api.v1.ws import manager

router = APIRouter()

@router.get("/projects/{project_id}/records", response_model=List[RecordSchema])
async def list_records(
    project_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    type: Optional[str] = Query("all", enum=["incoming", "outgoing", "all"]),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    last_visit: Optional[datetime] = Query(None)
):
    project = await db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Access check
    is_manager = project.manager_id == current_user.id
    membership = None
    if not is_manager:
        m_q = select(ProjectMembership).filter(ProjectMembership.project_id == project_id, ProjectMembership.user_id == current_user.id)
        membership = (await db.execute(m_q)).scalar_one_or_none()
        if not membership:
            raise HTTPException(status_code=403, detail="Access denied")
        if membership.is_blocked:
            raise HTTPException(status_code=403, detail="You are blocked")

    if project.status == ProjectStatus.LOCKED and not is_manager:
        raise HTTPException(status_code=403, detail="Project is locked")

    # Build query
    query = (
        select(Record, User.full_name)
        .join(User, Record.added_by == User.id)
        .filter(Record.project_id == project_id)
    )

    # Filter by type
    if type != "all":
        query = query.filter(Record.type == type)

    # Filter by role
    if current_user.role == UserRole.WORKER:
        # Workers only see their own records per prompt
        query = query.filter(Record.added_by == current_user.id)
    # Managers and Clients see all

    # Pagination
    query = query.order_by(Record.added_at.desc()).offset((page - 1) * limit).limit(limit)
    
    result = await db.execute(query)
    rows = result.all()
    
    records = []
    for r, name in rows:
        record_dict = RecordSchema.model_validate(r)
        record_dict.added_by_name = name
        if last_visit and r.added_at > last_visit:
            record_dict.is_new = True
        records.append(record_dict)
        
    return records

@router.post("/projects/{project_id}/records", response_model=RecordSchema)
async def create_record(
    project_id: uuid.UUID,
    record_in: RecordCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    project = await db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    if project.status == ProjectStatus.LOCKED and current_user.role != UserRole.MANAGER:
        raise HTTPException(status_code=403, detail="Project is locked")

    # Role check
    if current_user.role == UserRole.CLIENT:
        raise HTTPException(status_code=403, detail="Clients cannot add records")

    # Membership check for workers
    if current_user.role == UserRole.WORKER:
        m_q = select(ProjectMembership).filter(ProjectMembership.project_id == project_id, ProjectMembership.user_id == current_user.id)
        membership = (await db.execute(m_q)).scalar_one_or_none()
        if not membership or membership.is_blocked:
            raise HTTPException(status_code=403, detail="Not a member or blocked")

    record_date = record_in.date
    if current_user.role == UserRole.WORKER:
        record_date = date.today() # Workers can only add for today

    new_record = Record(
        project_id=project_id,
        added_by=current_user.id,
        type=record_in.type,
        item_name=record_in.item_name,
        amount=record_in.amount,
        notes=record_in.notes,
        date=record_date,
        receipt_url=record_in.receipt_url
    )
    db.add(new_record)
    await db.commit()
    await db.refresh(new_record)
    
    # Broadcast
    await manager.broadcast(str(project_id), {
        "type": "new_record",
        "payload": {
            "id": str(new_record.id),
            "project_id": str(new_record.project_id),
            "item_name": new_record.item_name,
            "amount": float(new_record.amount),
            "type": new_record.type,
            "notes": new_record.notes,
            "date": str(new_record.date),
            "receipt_url": new_record.receipt_url,
            "added_by": str(new_record.added_by),
            "added_by_name": current_user.full_name,
            "added_at": new_record.added_at.isoformat() if new_record.added_at else None
        }
    })
    
    res = RecordSchema.model_validate(new_record)
    res.added_by_name = current_user.full_name
    return res

@router.patch("/projects/{project_id}/records/{record_id}", response_model=RecordSchema)
async def update_record(
    project_id: uuid.UUID,
    record_id: uuid.UUID,
    record_in: RecordUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    record = await db.get(Record, record_id)
    if not record or record.project_id != project_id:
        raise HTTPException(status_code=404, detail="Record not found")
        
    # Access check
    is_manager = current_user.role == UserRole.MANAGER
    if not is_manager:
        if record.added_by != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized to edit this record")
        
        # 24h limit for workers
        if datetime.utcnow() > record.added_at + timedelta(hours=24):
            raise HTTPException(status_code=403, detail="Edit period expired (24h limit)")

    for field, value in record_in.model_dump(exclude_unset=True).items():
        setattr(record, field, value)
        
    await db.commit()
    await db.refresh(record)
    
    # Broadcast
    await manager.broadcast(str(project_id), {
        "type": "record_updated",
        "payload": {
            "id": str(record.id),
            "project_id": str(record.project_id),
            "item_name": record.item_name,
            "amount": float(record.amount),
            "type": record.type,
            "notes": record.notes,
            "date": str(record.date),
            "receipt_url": record.receipt_url,
            "added_by": str(record.added_by),
            "added_by_name": current_user.full_name,
            "added_at": record.added_at.isoformat() if record.added_at else None
        }
    })
    
    res = RecordSchema.model_validate(record)
    res.added_by_name = current_user.full_name
    return res

@router.delete("/projects/{project_id}/records/{record_id}")
async def delete_record(
    project_id: uuid.UUID,
    record_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    record = await db.get(Record, record_id)
    if not record or record.project_id != project_id:
        raise HTTPException(status_code=404, detail="Record not found")
        
    is_manager = current_user.role == UserRole.MANAGER
    if not is_manager:
        if record.added_by != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized to delete this record")
        
        # 24h limit
        if datetime.utcnow() > record.added_at + timedelta(hours=24):
            raise HTTPException(status_code=403, detail="Delete period expired (24h limit)")

    await db.delete(record)
    await db.commit()
    
    # Broadcast
    await manager.broadcast(str(project_id), {
        "type": "record_deleted",
        "payload": {
            "id": str(record_id)
        }
    })
    
    return {"message": "Record deleted"}

@router.post("/upload/receipt")
async def upload_receipt(
    file: UploadFile = File(...),
    current_user: Annotated[User, Depends(get_current_user)] = None
):
    if not current_user or current_user.role == UserRole.CLIENT:
        raise HTTPException(status_code=403, detail="Not authorized to upload")
        
    # Validate file type
    allowed_types = ["image/jpeg", "image/jpg", "image/png", "application/pdf"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Invalid file type")
        
    # Validate size (10MB)
    MAX_SIZE = 10 * 1024 * 1024
    content = await file.read()
    if len(content) > MAX_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 10MB)")
        
    bucket = get_bucket()
    
    # Generate unique filename
    file_id = str(uuid.uuid4())
    filename = f"{file_id}_{file.filename}"
    
    if bucket:
        # Firebase Storage
        blob = bucket.blob(f"receipts/{filename}")
        blob.upload_from_string(content, content_type=file.content_type)
        blob.make_public()
        return {"receipt_url": blob.public_url}
    else:
        # Local Storage Fallback
        local_path = os.path.join("uploads", filename)
        with open(local_path, "wb") as f:
            f.write(content)
        
        # In a real production app we'd use a proper URL. 
        # For local dev, we assume port 8000.
        return {"receipt_url": f"http://localhost:8000/uploads/{filename}"}
