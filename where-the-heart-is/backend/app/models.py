import uuid
from datetime import datetime

from sqlalchemy import Column, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship

from .database import Base


def gen_id() -> str:
    return uuid.uuid4().hex


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=gen_id)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    destinations = relationship("Destination", back_populates="owner", cascade="all, delete-orphan")


class Destination(Base):
    __tablename__ = "destinations"

    id = Column(String, primary_key=True, default=gen_id)
    owner_id = Column(String, ForeignKey("users.id"), nullable=False)

    title = Column(String, nullable=False)          # e.g. "Kyoto in autumn"
    place_name = Column(String, nullable=False)      # e.g. "Kyoto, Japan"
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)

    notes = Column(Text, default="")                 # why they want to go
    status = Column(String, default="dream")          # dream | planned | visited
    target_date = Column(String, nullable=True)       # free-text future itinerary date/window
    itinerary = Column(Text, default="")               # free-text mini itinerary

    photo_url = Column(String, nullable=True)
    ai_story = Column(Text, nullable=True)

    is_public = Column(Boolean, default=False)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    owner = relationship("User", back_populates="destinations")
