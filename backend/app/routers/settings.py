from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from .. import crud, schemas, auth, models

router = APIRouter(prefix="/settings", tags=["Settings"])

@router.get("/", response_model=List[schemas.SettingResponse])
def read_settings(db: Session = Depends(get_db)):
    crud.init_settings(db)  # ensure defaults are initialized
    return crud.get_settings(db)

@router.put("/{key}", response_model=schemas.SettingResponse)
def update_calculator_setting(
    key: str,
    setting_update: schemas.SettingUpdate,
    current_admin: models.Admin = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    setting = crud.set_setting(db=db, key=key, value=setting_update.value)
    return setting
