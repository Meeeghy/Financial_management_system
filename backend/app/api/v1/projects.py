from typing import Annotated, List, Dict
import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete, func

from app.database import get_db
from app.models.user import User, UserRole
from app.models.project import Project, ProjectStatus
from app.models.membership import ProjectMembership, MembershipRole
from app.models.record import Record, RecordType
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectListItem, ProjectDetail, ProjectJoin
from app.schemas.membership import MemberInfo
from app.core.dependencies import get_current_user
from app.utils.code_generator import generate_client_code, generate_worker_code
from app.core.security import hash_code, verify_code
from app.api.v1.ws import manager
from app.models.last_seen import LastSeen

router = APIRouter()

@router.post("", response_model=ProjectDetail)
async def create_project(
    project_in: ProjectCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    if current_user.role != UserRole.MANAGER:
        raise HTTPException(status_code=403, detail="Only managers can create projects")
    
    cli_plain = generate_client_code()
    wrk_plain = generate_worker_code()
    
    new_project = Project(
        name=project_in.name,
        description=project_in.description,
        initial_budget=project_in.initial_budget,
        manager_id=current_user.id,
        client_code=hash_code(cli_plain),
        worker_code=hash_code(wrk_plain),
        client_code_prefix=cli_plain, # Storing prefix for display
        worker_code_prefix=wrk_plain  # Storing prefix for display
    )
    db.add(new_project)
    await db.commit()
    await db.refresh(new_project)
    return new_project

@router.get("", response_model=List[ProjectListItem])
async def list_projects(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    print(f"DEBUG: Entered list_projects for user {current_user.email} with role {current_user.role}")
    if current_user.role == UserRole.MANAGER:
        print("DEBUG: User is a manager, fetching managed projects")
        query = select(Project).filter(Project.manager_id == current_user.id)
    else:
        print("DEBUG: User is not a manager, fetching joined projects")
        query = (
            select(Project)
            .join(ProjectMembership, Project.id == ProjectMembership.project_id)
            .filter(ProjectMembership.user_id == current_user.id)
        )
        
    result = await db.execute(query)
    projects = result.scalars().all()
    print(f"DEBUG: Found {len(projects)} projects")
    
    # Calculate stats for each project
    items = []
    for p in projects:
        # Get totals
        inc_q = select(func.sum(Record.amount)).filter(Record.project_id == p.id, Record.type == RecordType.INCOMING)
        out_q = select(func.sum(Record.amount)).filter(Record.project_id == p.id, Record.type == RecordType.OUTGOING)
        mem_q = select(func.count(ProjectMembership.id)).filter(ProjectMembership.project_id == p.id)
        
        inc = float((await db.execute(inc_q)).scalar() or 0.0)
        out = float((await db.execute(out_q)).scalar() or 0.0)
        mem = (await db.execute(mem_q)).scalar() or 0
        
        items.append(ProjectListItem(
            id=p.id,
            name=p.name,
            status=p.status,
            total_incoming=inc,
            total_outgoing=out,
            net_balance=inc - out,
            member_count=mem
        ))
    return items

@router.get("/{project_id}", response_model=ProjectDetail)
async def get_project(
    project_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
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
            raise HTTPException(status_code=403, detail="You are blocked from this project")
            
    if project.status == ProjectStatus.LOCKED and not is_manager:
        raise HTTPException(status_code=403, detail="Project is locked")
        
    # Get totals
    inc_q = select(func.sum(Record.amount)).filter(Record.project_id == project.id, Record.type == RecordType.INCOMING)
    out_q = select(func.sum(Record.amount)).filter(Record.project_id == project.id, Record.type == RecordType.OUTGOING)
    
    inc = float((await db.execute(inc_q)).scalar() or 0.0)
    out = float((await db.execute(out_q)).scalar() or 0.0)

    # Return detail, hiding codes for non-managers
    res = ProjectDetail.model_validate(project)
    res.total_incoming = inc
    res.total_outgoing = out
    res.net_balance = inc - out
    
    if not is_manager:
        res.client_code_prefix = None
        res.worker_code_prefix = None
    return res

@router.patch("/{project_id}", response_model=ProjectDetail)
async def update_project(
    project_id: uuid.UUID,
    project_in: ProjectUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    project = await db.get(Project, project_id)
    if not project or project.manager_id != current_user.id:
        raise HTTPException(status_code=404, detail="Project not found or access denied")
        
    for field, value in project_in.model_dump(exclude_unset=True).items():
        setattr(project, field, value)
        
    await db.commit()
    await db.refresh(project)
    return project

@router.delete("/{project_id}")
async def delete_project(
    project_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    project = await db.get(Project, project_id)
    if not project or project.manager_id != current_user.id:
        raise HTTPException(status_code=404, detail="Project not found or access denied")
        
    await db.delete(project)
    await db.commit()
    return {"message": "Project deleted successfully"}

@router.post("/{project_id}/lock")
async def lock_project(
    project_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    project = await db.get(Project, project_id)
    if not project or project.manager_id != current_user.id:
        raise HTTPException(status_code=404, detail="Project not found or access denied")
        
    project.status = ProjectStatus.LOCKED
    await db.commit()
    
    # Broadcast
    await manager.broadcast(str(project_id), {"type": "project_status_changed", "payload": {"status": "locked"}})
    
    return {"message": "Project locked"}

@router.post("/{project_id}/unlock")
async def unlock_project(
    project_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    project = await db.get(Project, project_id)
    if not project or project.manager_id != current_user.id:
        raise HTTPException(status_code=404, detail="Project not found or access denied")
        
    project.status = ProjectStatus.ACTIVE
    await db.commit()
    
    # Broadcast
    await manager.broadcast(str(project_id), {"type": "project_status_changed", "payload": {"status": "active"}})
    
    return {"message": "Project unlocked"}

@router.post("/{project_id}/regenerate-codes", response_model=ProjectDetail)
async def regenerate_codes(
    project_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    project = await db.get(Project, project_id)
    if not project or project.manager_id != current_user.id:
        raise HTTPException(status_code=404, detail="Project not found or access denied")
        
    cli_plain = generate_client_code()
    wrk_plain = generate_worker_code()
    
    project.client_code = hash_code(cli_plain)
    project.worker_code = hash_code(wrk_plain)
    project.client_code_prefix = cli_plain
    project.worker_code_prefix = wrk_plain
    
    # Delete all memberships
    await db.execute(delete(ProjectMembership).filter(ProjectMembership.project_id == project_id))
    
    await db.commit()
    await db.refresh(project)
    return project

@router.post("/join", response_model=ProjectDetail)
async def join_project(
    join_in: ProjectJoin,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    if current_user.role == UserRole.MANAGER:
        raise HTTPException(status_code=400, detail="Managers join projects via creation")

    # Find project by code (brute force check across all hashed codes - inefficient but per prompt)
    # Optimization: in a real app, we might store prefix in DB and lookup by prefix first.
    # Here we'll search all projects.
    result = await db.execute(select(Project))
    projects = result.scalars().all()
    
    matched_project = None
    role = None
    
    for p in projects:
        if verify_code(join_in.code, p.client_code):
            matched_project = p
            role = MembershipRole.CLIENT
            break
        if verify_code(join_in.code, p.worker_code):
            matched_project = p
            role = MembershipRole.WORKER
            break
            
    if not matched_project:
        raise HTTPException(status_code=404, detail="Invalid access code")
        
    if matched_project.status == ProjectStatus.LOCKED:
        raise HTTPException(status_code=403, detail="Project is locked")
        
    # Check existing membership
    m_q = select(ProjectMembership).filter(ProjectMembership.project_id == matched_project.id, ProjectMembership.user_id == current_user.id)
    existing = (await db.execute(m_q)).scalar_one_or_none()
    
    if existing:
        if existing.is_blocked:
            raise HTTPException(status_code=403, detail="You are blocked from this project")
        return matched_project # Already a member
        
    # Create membership
    new_member = ProjectMembership(
        project_id=matched_project.id,
        user_id=current_user.id,
        role=role
    )
    db.add(new_member)
    await db.commit()
    
    # Return detail (hidden codes)
    res = ProjectDetail.model_validate(matched_project)
    res.client_code_prefix = None
    res.worker_code_prefix = None
    return res

@router.get("/{project_id}/members", response_model=Dict[str, List[MemberInfo]])
async def list_members(
    project_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    from typing import Dict # For response model type hint
    project = await db.get(Project, project_id)
    if not project or project.manager_id != current_user.id:
        raise HTTPException(status_code=404, detail="Project not found or access denied")
        
    # Join with User to get names
    query = (
        select(ProjectMembership, User.full_name)
        .join(User, ProjectMembership.user_id == User.id)
        .filter(ProjectMembership.project_id == project_id)
    )
    result = await db.execute(query)
    members = result.all()
    
    workers = []
    clients = []
    
    for m, name in members:
        info = MemberInfo(
            user_id=m.user_id,
            full_name=name,
            role=m.role,
            is_blocked=m.is_blocked,
            joined_at=m.joined_at
        )
        if m.role == MembershipRole.WORKER:
            workers.append(info)
        else:
            clients.append(info)
            
    return {"workers": workers, "clients": clients}

@router.patch("/{project_id}/members/{user_id}/block")
async def block_member(
    project_id: uuid.UUID,
    user_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    project = await db.get(Project, project_id)
    if not project or project.manager_id != current_user.id:
        raise HTTPException(status_code=404, detail="Project not found or access denied")
        
    m_q = select(ProjectMembership).filter(ProjectMembership.project_id == project_id, ProjectMembership.user_id == user_id)
    membership = (await db.execute(m_q)).scalar_one_or_none()
    
    if not membership:
        raise HTTPException(status_code=404, detail="Member not found")
        
    membership.is_blocked = True
    await db.commit()
    return {"message": "Member blocked"}

@router.patch("/{project_id}/members/{user_id}/unblock")
async def unblock_member(
    project_id: uuid.UUID,
    user_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    project = await db.get(Project, project_id)
    if not project or project.manager_id != current_user.id:
        raise HTTPException(status_code=404, detail="Project not found or access denied")
        
    m_q = select(ProjectMembership).filter(ProjectMembership.project_id == project_id, ProjectMembership.user_id == user_id)
    membership = (await db.execute(m_q)).scalar_one_or_none()
    
    if not membership:
        raise HTTPException(status_code=404, detail="Member not found")
        
    membership.is_blocked = False
    await db.commit()
    return {"message": "Member unblocked"}

@router.post("/{project_id}/seen")
async def update_last_seen(
    project_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    # Upsert logic
    from sqlalchemy.dialects.postgresql import insert
    
    stmt = insert(LastSeen).values(
        id=uuid.uuid4(),
        project_id=project_id,
        user_id=current_user.id,
        last_seen_at=datetime.utcnow()
    )
    stmt = stmt.on_conflict_do_update(
        constraint='uq_project_user_seen',
        set_={'last_seen_at': datetime.utcnow()}
    )
    await db.execute(stmt)
    await db.commit()
    return {"status": "ok"}

@router.get("/{project_id}/members/last-seen")
async def get_members_last_seen(
    project_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    if current_user.role != UserRole.MANAGER:
        raise HTTPException(status_code=403, detail="Manager only")
        
    query = (
        select(User.id, User.full_name, ProjectMembership.role, LastSeen.last_seen_at)
        .join(ProjectMembership, User.id == ProjectMembership.user_id)
        .outerjoin(LastSeen, (User.id == LastSeen.user_id) & (ProjectMembership.project_id == LastSeen.project_id))
        .filter(ProjectMembership.project_id == project_id)
    )
    
    result = await db.execute(query)
    rows = result.all()
    
    def get_time_ago(dt: Optional[datetime]):
        if not dt: return "Never opened"
        diff = datetime.utcnow() - dt
        if diff < timedelta(minutes=1): return "Just now"
        if diff < timedelta(hours=1): return f"{int(diff.seconds / 60)} minutes ago"
        if diff < timedelta(days=1): return f"{int(diff.seconds / 3600)} hours ago"
        return f"{diff.days} days ago"

    members = []
    for uid, name, role, seen_at in rows:
        members.append({
            "user_id": uid,
            "full_name": name,
            "role": role,
            "last_seen_at": seen_at,
            "human_readable": get_time_ago(seen_at)
        })
        
    return members

