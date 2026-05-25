from pydantic import BaseModel, EmailStr, ConfigDict, Field, field_validator
from datetime import datetime
import uuid
from typing import Optional
from app.models.user import UserRole
import re

# Password validation helper
def validate_password_strength(password: str):
    if len(password) < 8:
        raise ValueError("Password must be at least 8 characters long")
    if not re.search(r"[A-Z]", password):
        raise ValueError("Password must contain at least one uppercase letter")
    if not re.search(r"[0-9]", password):
        raise ValueError("Password must contain at least one number")
    if not re.search(r"[!@#$%^&*(),.?\":{}|<> \-_]", password):
        raise ValueError("Password must contain at least one special character")
    return password

class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: UserRole

class UserCreate(UserBase):
    password: str

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        return validate_password_strength(v)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserMe

class UserMe(UserBase):
    id: uuid.UUID
    phone_number: Optional[str] = None
    profile_picture_url: Optional[str] = None
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class UserUpdateMe(BaseModel):
    full_name: str

class ForgotPassword(BaseModel):
    email: Optional[EmailStr] = None
    phone_number: Optional[str] = None

class ResetPassword(BaseModel):
    identifier: str # Email or Phone
    otp: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        return validate_password_strength(v)

class ChangeEmailRequest(BaseModel):
    new_email: EmailStr

class ChangeEmailConfirm(BaseModel):
    new_email: EmailStr
    otp: str

class ChangePassword(BaseModel):
    current_password: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        return validate_password_strength(v)

class PhoneRequest(BaseModel):
    phone_number: str

class PhoneConfirm(BaseModel):
    phone_number: str
    otp: str
