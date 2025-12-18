from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from models.database import get_db, ViolationRecord
from schemas import schemas

router = APIRouter()

@router.get("/", response_model=List[schemas.ViolationRecord])
def list_violations(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """
    Returns a list of all recorded traffic violations.
    """
    violations = db.query(ViolationRecord).offset(skip).limit(limit).all()
    return violations

@router.get("/{plate_number}", response_model=List[schemas.ViolationRecord])
def get_violations_by_plate(plate_number: str, db: Session = Depends(get_db)):
    """
    Retrieves all violation records for a specific license plate.
    """
    violations = db.query(ViolationRecord).filter(ViolationRecord.plate_number == plate_number).all()
    return violations
