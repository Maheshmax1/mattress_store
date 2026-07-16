import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base, SessionLocal
from .routers import auth, products, inquiries, settings
from . import models, crud

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Nagarathinam Mattress Shop API",
    description="Backend API for Nagarathinam Silk Cotton Mattress Store",
    version="1.0.0"
)

# CORS configuration
origins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:80",
    "*"  # Allow all for easy cloud deployments; restrict in production
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api")
app.include_router(products.router, prefix="/api")
app.include_router(inquiries.router, prefix="/api")
app.include_router(settings.router, prefix="/api")

@app.on_event("startup")
def startup_populate():
    db = SessionLocal()
    try:
        # Seed settings
        crud.init_settings(db)
        
        # Seed initial admin if it doesn't exist (e.g. admin / admin123)
        # Note: In production, the admin should register via /register-initial or update their password immediately
        admin_count = db.query(models.Admin).count()
        if admin_count == 0:
            # We seed a default admin for convenience. Hashed properly.
            default_admin = models.Admin(
                username="admin", 
                hashed_password="$mypasswordhash$"  # Will be set to a real hash
            )
            from .auth import get_password_hash
            default_admin.hashed_password = get_password_hash("nagarathinam123")
            db.add(default_admin)
            db.commit()
            print("Default admin created: admin / nagarathinam123")

        # Seed products if empty
        product_count = db.query(models.Product).count()
        if product_count == 0:
            initial_products = [
                models.Product(
                    name="Standard Ilavam Panju Mattress (Single)",
                    description="100% pure organic kapok (ilavam panju) mattress. Breathable, hypoallergenic, and provides superb spinal alignment. Size: 72 x 36 x 4 inches.",
                    category="Mattress",
                    base_price=4800.0,
                    image_url="https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=500&auto=format&fit=crop&q=60",
                    is_available=True
                ),
                models.Product(
                    name="Premium Silk Cotton Mattress (Queen)",
                    description="Handcrafted with top-tier silk cotton. Naturally cool, zero heat absorption, and chemical-free. Size: 75 x 60 x 5 inches.",
                    category="Mattress",
                    base_price=9200.0,
                    image_url="https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=500&auto=format&fit=crop&q=60",
                    is_available=True
                ),
                models.Product(
                    name="Luxury Kapok Cotton Pillow",
                    description="Soft, organic silk cotton fill. Keeps its shape, supports the neck, and prevents allergies. Naturally cool sleeping pillow.",
                    category="Pillow",
                    base_price=350.0,
                    image_url="https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=500&auto=format&fit=crop&q=60",
                    is_available=True
                ),
                models.Product(
                    name="Custom Size Bed Mattress",
                    description="Have a unique cot? We build custom mattresses tailored precisely to your requested length, width, and thickness. Use our interactive calculator on the home page!",
                    category="Custom Bed",
                    base_price=0.0,  # dynamic pricing
                    image_url="https://images.unsplash.com/photo-1540518614846-7eded433c457?w=500&auto=format&fit=crop&q=60",
                    is_available=True
                )
            ]
            db.add_all(initial_products)
            db.commit()
            print("Initial products seeded successfully.")
    except Exception as e:
        print(f"Error seeding DB: {e}")
    finally:
        db.close()

@app.get("/")
def root():
    return {"message": "Welcome to Nagarathinam Mattress Shop API. Go to /docs for Swagger documentation."}
