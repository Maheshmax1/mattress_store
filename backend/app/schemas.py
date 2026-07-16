from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# --- Product Schemas ---
class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    category: str
    base_price: float
    image_url: Optional[str] = None
    is_available: Optional[bool] = True

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    base_price: Optional[float] = None
    image_url: Optional[str] = None
    is_available: Optional[bool] = None

class ProductResponse(ProductBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# --- Inquiry Schemas ---
class InquiryBase(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: Optional[EmailStr] = None
    item_type: str
    size_length: Optional[float] = None
    size_width: Optional[float] = None
    size_thickness: Optional[float] = None
    custom_notes: Optional[str] = None
    estimated_price: Optional[float] = None

class InquiryCreate(InquiryBase):
    pass

class InquiryUpdate(BaseModel):
    status: str  # "Pending", "Contacted", "Completed", "Cancelled"

class InquiryResponse(InquiryBase):
    id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


# --- Auth Schemas ---
class AdminCreate(BaseModel):
    username: str
    password: str

class AdminResponse(BaseModel):
    id: int
    username: str
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None


# --- Setting Schemas ---
class SettingBase(BaseModel):
    key: str
    value: str

class SettingUpdate(BaseModel):
    value: str

class SettingResponse(SettingBase):
    class Config:
        from_attributes = True
