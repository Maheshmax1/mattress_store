from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from .. import crud, schemas, auth, models

router = APIRouter(prefix="/inquiries", tags=["Inquiries"])

@router.post("/", response_model=schemas.InquiryResponse, status_code=status.HTTP_201_CREATED)
def create_new_inquiry(inquiry: schemas.InquiryCreate, db: Session = Depends(get_db)):
    return crud.create_inquiry(db=db, inquiry=inquiry)

@router.get("/", response_model=List[schemas.InquiryResponse])
def read_inquiries(
    skip: int = 0, 
    limit: int = 100, 
    current_admin: models.Admin = Depends(auth.get_current_admin), 
    db: Session = Depends(get_db)
):
    return crud.get_inquiries(db=db, skip=skip, limit=limit)

@router.put("/{inquiry_id}", response_model=schemas.InquiryResponse)
def update_inquiry_state(
    inquiry_id: int,
    inquiry_update: schemas.InquiryUpdate,
    current_admin: models.Admin = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    db_inquiry = crud.update_inquiry_status(db=db, inquiry_id=inquiry_id, status=inquiry_update.status)
    if db_inquiry is None:
        raise HTTPException(status_code=404, detail="Inquiry not found")
    return db_inquiry
