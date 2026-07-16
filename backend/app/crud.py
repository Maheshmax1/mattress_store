from sqlalchemy.orm import Session
from . import models, schemas, auth

# --- Product CRUD ---
def get_product(db: Session, product_id: int):
    return db.query(models.Product).filter(models.Product.id == product_id).first()

def get_products(db: Session, category: str = None, skip: int = 0, limit: int = 100):
    query = db.query(models.Product)
    if category:
        query = query.filter(models.Product.category == category)
    return query.offset(skip).limit(limit).all()

def create_product(db: Session, product: schemas.ProductCreate):
    db_product = models.Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

def update_product(db: Session, product_id: int, product: schemas.ProductUpdate):
    db_product = get_product(db, product_id)
    if not db_product:
        return None
    for key, value in product.model_dump(exclude_unset=True).items():
        setattr(db_product, key, value)
    db.commit()
    db.refresh(db_product)
    return db_product

def delete_product(db: Session, product_id: int):
    db_product = get_product(db, product_id)
    if db_product:
        db.delete(db_product)
        db.commit()
        return True
    return False


# --- Inquiry CRUD ---
def get_inquiry(db: Session, inquiry_id: int):
    return db.query(models.Inquiry).filter(models.Inquiry.id == inquiry_id).first()

def get_inquiries(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Inquiry).order_by(models.Inquiry.created_at.desc()).offset(skip).limit(limit).all()

def create_inquiry(db: Session, inquiry: schemas.InquiryCreate):
    db_inquiry = models.Inquiry(**inquiry.model_dump())
    db.add(db_inquiry)
    db.commit()
    db.refresh(db_inquiry)
    return db_inquiry

def update_inquiry_status(db: Session, inquiry_id: int, status: str):
    db_inquiry = get_inquiry(db, inquiry_id)
    if not db_inquiry:
        return None
    db_inquiry.status = status
    db.commit()
    db.refresh(db_inquiry)
    return db_inquiry


# --- Admin CRUD ---
def get_admin_by_username(db: Session, username: str):
    return db.query(models.Admin).filter(models.Admin.username == username).first()

def create_admin(db: Session, admin: schemas.AdminCreate):
    hashed_pwd = auth.get_password_hash(admin.password)
    db_admin = models.Admin(username=admin.username, hashed_password=hashed_pwd)
    db.add(db_admin)
    db.commit()
    db.refresh(db_admin)
    return db_admin


# --- Setting CRUD ---
def get_setting(db: Session, key: str):
    return db.query(models.Setting).filter(models.Setting.key == key).first()

def get_settings(db: Session):
    return db.query(models.Setting).all()

def set_setting(db: Session, key: str, value: str):
    db_setting = get_setting(db, key)
    if db_setting:
        db_setting.value = value
    else:
        db_setting = models.Setting(key=key, value=value)
        db.add(db_setting)
    db.commit()
    db.refresh(db_setting)
    return db_setting

def init_settings(db: Session):
    # Initialize default settings if they don't exist
    defaults = {
        "price_per_sq_inch": "1.25",       # Base price factor per square inch
        "price_multiplier_cotton": "1.0",  # Multiplier for pure silk cotton (Standard)
        "price_multiplier_premium": "1.4", # Multiplier for premium organic ilavam panju
        "price_per_inch_thickness": "150", # Base price added per inch of mattress thickness
        "min_shipping_fee": "300",          # Shipping charge inside Chennai
    }
    for key, value in defaults.items():
        if not get_setting(db, key):
            set_setting(db, key, value)
