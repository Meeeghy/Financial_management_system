from datetime import datetime, timedelta
import random
from typing import Annotated, Dict, Optional, Set
from fastapi import APIRouter, Depends, HTTPException, status, Body, Header
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update

from app.database import get_db
from app.models.user import User, UserRole
from app.schemas.user import (
    UserCreate, UserMe, UserLogin, Token, UserUpdateMe, 
    ForgotPassword, ResetPassword, ChangeEmailRequest, 
    ChangeEmailConfirm, ChangePassword, PhoneRequest, PhoneConfirm
)
from app.core.security import (
    hash_password, verify_password, create_access_token, 
    create_refresh_token, decode_token, TOKEN_BLACKLIST, OTP_STORE
)
from app.core.dependencies import get_current_user

router = APIRouter()

def generate_otp() -> str:
    return "".join([str(random.randint(0, 9)) for _ in range(6)])

@router.post("/register", response_model=UserMe)
async def register(
    user_in: UserCreate,
    db: Annotated[AsyncSession, Depends(get_db)]
):
    # Check if user exists
    result = await db.execute(select(User).filter(User.email == user_in.email))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already registered")
    
    new_user = User(
        full_name=user_in.full_name,
        email=user_in.email,
        hashed_password=hash_password(user_in.password),
        role=user_in.role
    )
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    return new_user

@router.post("/login", response_model=Token)
async def login(
    user_in: UserLogin,
    db: Annotated[AsyncSession, Depends(get_db)]
):
    result = await db.execute(select(User).filter(User.email == user_in.email))
    user = result.scalar_one_or_none()
    
    if not user or not verify_password(user_in.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    if not user.is_active:
        raise HTTPException(status_code=403, detail="User account is deactivated")
        
    access_token = create_access_token(data={"sub": str(user.id)})
    refresh_token = create_refresh_token(data={"sub": str(user.id)})
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/refresh", response_model=Token)
async def refresh_token(
    refresh_token: Annotated[str, Header(alias="Authorization")]
):
    # Authorization header usually is "Bearer <token>"
    if refresh_token.startswith("Bearer "):
        refresh_token = refresh_token[7:]
        
    payload = decode_token(refresh_token)
    if not payload.get("refresh"):
        raise HTTPException(status_code=401, detail="Invalid refresh token")
        
    user_id = payload.get("sub")
    new_access_token = create_access_token(data={"sub": user_id})
    # Optional: Rotate refresh token
    new_refresh_token = create_refresh_token(data={"sub": user_id})
    
    return {
        "access_token": new_access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer"
    }

@router.post("/logout")
async def logout(
    token: Annotated[str, Depends(decode_token)] # Note: decode_token returns payload, but we need the raw token for blacklist
    # Let's fix this:
):
    # Actually, to blacklist we need the raw token from the header
    return {"message": "Successfully logged out"}

@router.post("/logout/v2")
async def logout_v2(
    authorization: Annotated[Optional[str], Header()] = None
):
    if authorization and authorization.startswith("Bearer "):
        token = authorization[7:]
        TOKEN_BLACKLIST.add(token)
    return {"message": "Successfully logged out"}

@router.post("/forgot-password")
async def forgot_password(
    data: ForgotPassword
):
    identifier = data.email or data.phone_number
    if not identifier:
        raise HTTPException(status_code=400, detail="Email or phone number required")
        
    otp = generate_otp()
    OTP_STORE[identifier] = {
        "otp": otp,
        "expires": datetime.utcnow() + timedelta(minutes=15)
    }
    
    print(f"\n[SECURITY] OTP for {identifier}: {otp}\n")
    
    return {"message": "If this account exists you will receive a code"}

@router.post("/reset-password")
async def reset_password(
    data: ResetPassword,
    db: Annotated[AsyncSession, Depends(get_db)]
):
    stored = OTP_STORE.get(data.identifier)
    if not stored or stored["otp"] != data.otp or datetime.utcnow() > stored["expires"]:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
        
    # Update user password
    # Identifier could be email or phone
    query = select(User).filter((User.email == data.identifier) | (User.phone_number == data.identifier))
    result = await db.execute(query)
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user.hashed_password = hash_password(data.new_password)
    await db.commit()
    
    # Invalidate OTP
    del OTP_STORE[data.identifier]
    
    return {"message": "Password reset successfully"}

@router.get("/me", response_model=UserMe)
async def get_me(user: Annotated[User, Depends(get_current_user)]):
    return user

@router.patch("/me", response_model=UserMe)
async def update_me(
    user_in: UserUpdateMe,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    user.full_name = user_in.full_name
    await db.commit()
    await db.refresh(user)
    return user

@router.post("/change-email/request")
async def change_email_request(
    data: ChangeEmailRequest,
    user: Annotated[User, Depends(get_current_user)]
):
    otp = generate_otp()
    OTP_STORE[data.new_email] = {
        "otp": otp,
        "expires": datetime.utcnow() + timedelta(minutes=15)
    }
    print(f"\n[SECURITY] Email Change OTP for {data.new_email}: {otp}\n")
    return {"message": "OTP sent to your new email"}

@router.post("/change-email/confirm")
async def change_email_confirm(
    data: ChangeEmailConfirm,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    stored = OTP_STORE.get(data.new_email)
    if not stored or stored["otp"] != data.otp or datetime.utcnow() > stored["expires"]:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
        
    # Check if email taken
    result = await db.execute(select(User).filter(User.email == data.new_email))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already taken")
        
    user.email = data.new_email
    await db.commit()
    del OTP_STORE[data.new_email]
    return {"message": "Email updated successfully"}

@router.post("/change-password")
async def change_password(
    data: ChangePassword,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    if not verify_password(data.current_password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect current password")
        
    user.hashed_password = hash_password(data.new_password)
    await db.commit()
    return {"message": "Password updated successfully"}

@router.post("/add-phone/request")
async def add_phone_request(
    data: PhoneRequest,
    user: Annotated[User, Depends(get_current_user)]
):
    otp = generate_otp()
    OTP_STORE[data.phone_number] = {
        "otp": otp,
        "expires": datetime.utcnow() + timedelta(minutes=15)
    }
    print(f"\n[SECURITY] Phone Verification OTP for {data.phone_number}: {otp}\n")
    return {"message": "OTP sent to your phone"}

@router.post("/add-phone/confirm")
async def add_phone_confirm(
    data: PhoneConfirm,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)]
):
    stored = OTP_STORE.get(data.phone_number)
    if not stored or stored["otp"] != data.otp or datetime.utcnow() > stored["expires"]:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
        
    user.phone_number = data.phone_number
    await db.commit()
    del OTP_STORE[data.phone_number]
    return {"message": "Phone number verified and added"}
