import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import os

# Set environment to use a test SQLite database before imports
os.environ["DATABASE_URL"] = "sqlite:///./test.db"

from app.main import app
from app.database import Base, get_db

# Create test engine and session
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Clean and rebuild database for testing
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert "Swagger" in response.json()["message"]

def test_read_settings():
    response = client.get("/api/settings/")
    assert response.status_code == 200
    settings = response.json()
    assert len(settings) > 0
    # Check default keys are seeded
    keys = [s["key"] for s in settings]
    assert "price_per_sq_inch" in keys
    assert "price_multiplier_cotton" in keys

def test_create_inquiry():
    payload = {
        "customer_name": "Test Customer",
        "customer_phone": "9876543210",
        "customer_email": "test@example.com",
        "item_type": "Custom Mattress",
        "size_length": 72.0,
        "size_width": 36.0,
        "size_thickness": 4.0,
        "custom_notes": "Urgent delivery",
        "estimated_price": 5000.0
    }
    response = client.post("/api/inquiries/", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["customer_name"] == "Test Customer"
    assert data["status"] == "Pending"
    assert data["id"] is not None

def test_read_products():
    response = client.get("/api/products/")
    assert response.status_code == 200
    products = response.json()
    # Check we seeded some items during startup populate
    assert len(products) > 0
    assert any(p["name"].startswith("Standard") for p in products)
