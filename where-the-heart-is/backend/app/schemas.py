from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, ConfigDict


# ---- Auth ----

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    username: str
    email: EmailStr


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---- Destinations ----

class DestinationCreate(BaseModel):
    title: str
    place_name: str
    lat: float
    lng: float
    notes: Optional[str] = ""
    status: Optional[str] = "dream"
    target_date: Optional[str] = None
    itinerary: Optional[str] = ""
    is_public: Optional[bool] = False


class DestinationUpdate(BaseModel):
    title: Optional[str] = None
    place_name: Optional[str] = None
    lat: Optional[float] = None
    lng: Optional[float] = None
    notes: Optional[str] = None
    status: Optional[str] = None
    target_date: Optional[str] = None
    itinerary: Optional[str] = None
    is_public: Optional[bool] = None


class DestinationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    owner_id: str
    title: str
    place_name: str
    lat: float
    lng: float
    notes: str
    status: str
    target_date: Optional[str]
    itinerary: str
    photo_url: Optional[str]
    ai_story: Optional[str]
    is_public: bool
    created_at: datetime
    updated_at: datetime


class StoryOut(BaseModel):
    ai_story: str
