from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from ..database import get_db
from .. import crud, schemas, auth, models

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    admin = crud.get_admin_by_username(db, form_data.username)
    if not admin or not auth.verify_password(form_data.password, admin.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = auth.create_access_token(data={"sub": admin.username})
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/register-initial", response_model=schemas.AdminResponse)
def register_initial(admin_in: schemas.AdminCreate, db: Session = Depends(get_db)):
    # Only allow initial admin registration if no admin exists
    admin_count = db.query(models.Admin).count()
    if admin_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Admin user already exists. Registration closed."
        )
    return crud.create_admin(db, admin_in)

@router.get("/me", response_model=schemas.AdminResponse)
def get_me(current_admin: models.Admin = Depends(auth.get_current_admin)):
    return current_admin
