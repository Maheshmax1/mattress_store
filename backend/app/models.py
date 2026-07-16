import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text
from .database import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String, index=True, nullable=False)  # "Mattress", "Pillow", "Bed Frame", etc.
    base_price = Column(Float, nullable=False)
    image_url = Column(String, nullable=True)
    is_available = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

class Inquiry(Base):
    __tablename__ = "inquiries"

    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String, nullable=False)
    customer_phone = Column(String, nullable=False)
    customer_email = Column(String, nullable=True)
    item_type = Column(String, nullable=False)  # "Custom Mattress", "Standard Mattress", "Pillow", etc.
    size_length = Column(Float, nullable=True)  # in inches
    size_width = Column(Float, nullable=True)   # in inches
    size_thickness = Column(Float, nullable=True) # in inches
    custom_notes = Column(Text, nullable=True)
    estimated_price = Column(Float, nullable=True)
    status = Column(String, default="Pending")  # "Pending", "Contacted", "Completed", "Cancelled"
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Admin(Base):
    __tablename__ = "admins"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Setting(Base):
    __tablename__ = "settings"

    key = Column(String, primary_key=True, index=True)  # e.g., "price_per_sq_inch", "price_per_inch_thickness"
    value = Column(String, nullable=False)
