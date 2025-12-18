from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, Boolean, Integer
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, MappedAsDataclass, relationship, foreign
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from typing import List, Optional

import os
import sys

# Add backend directory to path for imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import config

class Base(DeclarativeBase, MappedAsDataclass):
    """
    Abstract Base class for all database models using SQLAlchemy 2.0 
    Mapped style with Dataclass integration.
    """
    pass

class User(Base):
    """
    Model representing an administrative user.
    """
    __tablename__ = "users"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True, init=False)
    username: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    email: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String(200))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default_factory=datetime.utcnow, init=False)

class VehicleOwner(Base):
    """
    Model representing a vehicle owner.
    """
    __tablename__ = "vehicle_owners"
    
    plate_number: Mapped[str] = mapped_column(String(20), primary_key=True)
    owner_name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(100))
    phone_number: Mapped[str] = mapped_column(String(20))
    
    # Relationship to violations
    violations: Mapped[List["ViolationRecord"]] = relationship(
        back_populates="owner", 
        cascade="all, delete-orphan",
        primaryjoin="VehicleOwner.plate_number == foreign(ViolationRecord.plate_number)",
        default_factory=list
    )

class ViolationRecord(Base):
    """
    Model representing a recorded traffic violation.
    """
    __tablename__ = "violation_records"
    
    # init=False because violation_id is autoincremented by the DB
    violation_id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, init=False)
    plate_number: Mapped[str] = mapped_column(String(20))
    violation_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    image_path: Mapped[str] = mapped_column(String(255))
    timestamp: Mapped[datetime] = mapped_column(DateTime, default_factory=datetime.utcnow)
    notification_sent: Mapped[bool] = mapped_column(Boolean, default=False)
    agent_analysis: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True, default=None)
    
    # Relationship back to owner
    owner: Mapped[Optional["VehicleOwner"]] = relationship(
        back_populates="violations",
        primaryjoin="foreign(ViolationRecord.plate_number) == VehicleOwner.plate_number",
        default=None
    )

# Setup Database Connection
# Note: check_same_thread=False is required for SQLite in multithreaded environments (like FastAPI)
engine = create_engine(
    config.settings.DATABASE_URL, 
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    """
    Creates all tables in the database.
    """
    Base.metadata.create_all(bind=engine)

def get_db():
    """
    Dependency to provide a database session for each request.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
