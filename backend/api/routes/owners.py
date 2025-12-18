from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

import sys
import os

# Add parent directory to path for imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from models.database import get_db, VehicleOwner
from schemas import schemas

router = APIRouter()

@router.post("/", response_model=schemas.VehicleOwner, status_code=status.HTTP_201_CREATED)
def register_owner(owner: schemas.VehicleOwnerCreate, db: Session = Depends(get_db)):
    """
    Registers a new vehicle owner in the system.
    """
    db_owner = db.query(VehicleOwner).filter(VehicleOwner.plate_number == owner.plate_number).first()
    if db_owner:
        raise HTTPException(
            status_code=400, 
            detail=f"Vehicle with plate {owner.plate_number} already registered"
        )
    
    # Create new owner (VehicleOwner is a dataclass thanks to MappedAsDataclass)
    new_owner = VehicleOwner(
        plate_number=owner.plate_number,
        owner_name=owner.owner_name,
        email=owner.email,
        phone_number=owner.phone_number
    )
    
    db.add(new_owner)
    db.commit()
    db.refresh(new_owner)
    return new_owner

@router.get("/", response_model=List[schemas.VehicleOwner])
def list_owners(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """
    Returns a list of all registered vehicle owners.
    """
    owners = db.query(VehicleOwner).offset(skip).limit(limit).all()
    return owners

@router.get("/{plate_number}", response_model=schemas.VehicleOwner)
def get_owner(plate_number: str, db: Session = Depends(get_db)):
    """
    Retrieves details for a specific vehicle owner by plate number.
    """
    owner = db.query(VehicleOwner).filter(VehicleOwner.plate_number == plate_number).first()
    if not owner:
        raise HTTPException(
            status_code=404, 
            detail=f"Owner for plate {plate_number} not found"
        )
    return owner
