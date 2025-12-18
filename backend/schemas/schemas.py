from pydantic import BaseModel, EmailStr, ConfigDict
from datetime import datetime
from typing import List, Optional, Any

class VehicleOwnerBase(BaseModel):
    """
    Base schema for vehicle owner data.
    """
    plate_number: str
    owner_name: str
    email: EmailStr
    phone_number: str

class VehicleOwnerCreate(VehicleOwnerBase):
    """
    Schema for creating a new vehicle owner.
    """
    pass

class VehicleOwner(VehicleOwnerBase):
    """
    Schema for vehicle owner response including internal config.
    """
    model_config = ConfigDict(from_attributes=True)

class ViolationRecordBase(BaseModel):
    """
    Base schema for violation records.
    """
    plate_number: str
    violation_type: Optional[str]
    timestamp: datetime
    image_path: str
    notification_sent: bool = False

class ViolationRecordCreate(ViolationRecordBase):
    """
    Schema for creating a new violation record.
    """
    pass

class ViolationRecord(ViolationRecordBase):
    """
    Schema for violation record response.
    """
    violation_id: int
    model_config = ConfigDict(from_attributes=True)

class DetectionResponse(BaseModel):
    """
    Schema for the main detection API response.
    """
    violation_id: Optional[int] = None
    violation_detected: bool
    confidence: float
    plate_number: Optional[str] = None
    owner_name: Optional[str] = None
    violation_type: Optional[str] = None
    notification_sent: bool = False
    agent_analysis: Optional[str] = None

class UserBase(BaseModel):
    username: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class TaskResponse(BaseModel):
    task_id: str
    message: str

class SseEvent(BaseModel):
    event: str  # e.g., "status", "plate_detected", "agent_thought", "completed"
    data: Any
    message: str
