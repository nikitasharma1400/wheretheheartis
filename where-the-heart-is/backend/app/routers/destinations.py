from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/destinations", tags=["destinations"])


@router.get("/mine", response_model=List[schemas.DestinationOut])
def list_mine(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(models.Destination)
        .filter(models.Destination.owner_id == current_user.id)
        .order_by(models.Destination.created_at.desc())
        .all()
    )


@router.get("/explore", response_model=List[schemas.DestinationOut])
def explore_public(db: Session = Depends(get_db)):
    """Public feed: everyone's public pins, for the world map."""
    return (
        db.query(models.Destination)
        .filter(models.Destination.is_public == True)  # noqa: E712
        .order_by(models.Destination.created_at.desc())
        .all()
    )


@router.get("/{destination_id}", response_model=schemas.DestinationOut)
def get_destination(
    destination_id: str,
    current_user: Optional[models.User] = Depends(auth.get_current_user_optional),
    db: Session = Depends(get_db),
):
    dest = db.query(models.Destination).filter(models.Destination.id == destination_id).first()
    if not dest:
        raise HTTPException(status_code=404, detail="Destination not found")
    if not dest.is_public and (not current_user or current_user.id != dest.owner_id):
        raise HTTPException(status_code=403, detail="This dream is private")
    return dest


@router.post("", response_model=schemas.DestinationOut)
def create_destination(
    payload: schemas.DestinationCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    dest = models.Destination(owner_id=current_user.id, **payload.model_dump())
    db.add(dest)
    db.commit()
    db.refresh(dest)
    return dest


@router.patch("/{destination_id}", response_model=schemas.DestinationOut)
def update_destination(
    destination_id: str,
    payload: schemas.DestinationUpdate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    dest = db.query(models.Destination).filter(models.Destination.id == destination_id).first()
    if not dest:
        raise HTTPException(status_code=404, detail="Destination not found")
    if dest.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your dream to edit")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(dest, field, value)

    db.commit()
    db.refresh(dest)
    return dest


@router.delete("/{destination_id}")
def delete_destination(
    destination_id: str,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    dest = db.query(models.Destination).filter(models.Destination.id == destination_id).first()
    if not dest:
        raise HTTPException(status_code=404, detail="Destination not found")
    if dest.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your dream to delete")

    db.delete(dest)
    db.commit()
    return {"ok": True}
