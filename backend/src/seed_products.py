"""
Product Seeder Script
Seeds the database with products from backend/src/data/products-s.csv.
Run: python -m src.seed_products  (from backend/ directory)
"""
import sys
import os
import csv
import json

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.database import SessionLocal
from src.models import Product, Favorite
from sqlalchemy import text

def seed_products():
    db = SessionLocal()

    count = db.query(Product).count()
    if count > 0:
        print("Clearing favorites first to avoid foreign key violations...")
        fav_count = db.query(Favorite).count()
        print(f"Found {fav_count} favorites to delete.")
        # db.query(Favorite).delete()
        # db.commit()
        # Use raw SQL to force deletion
        db.execute(text("DELETE FROM favorites"))
        db.commit()
        
        fav_count_after = db.query(Favorite).count()
        print(f"Favorites remaining: {fav_count_after}")

        db.query(Product).delete()
        db.commit()
    
    # Alter table to support longer URLs (Text type) - works on both PostgreSQL and MySQL
    try:
        print("Altering table to support long URLs...")
        # Try PostgreSQL syntax first
        try:
            db.execute(text("ALTER TABLE products ALTER COLUMN shopee_url TYPE TEXT;"))
            db.execute(text("ALTER TABLE products ALTER COLUMN lazada_url TYPE TEXT;"))
            db.commit()
        except Exception:
            db.rollback()
            # Fallback to MySQL syntax
            db.execute(text("ALTER TABLE products MODIFY shopee_url TEXT;"))
            db.execute(text("ALTER TABLE products MODIFY lazada_url TEXT;"))
            db.commit()
    except Exception as e:
        print(f"Warning: Could not alter table (might already be updated or diff DB): {e}")
        db.rollback()
    csv_path = os.path.join(os.path.dirname(__file__), "data", "products-s.csv")
    print(f"Reading products from {csv_path}...")

    products_data = []
    
    try:
        with open(csv_path, mode='r', encoding='utf-8') as csv_file:
            # Skip Sniffer, assume comma delimiter and header exists
            reader = csv.DictReader(csv_file)
            
            for row in reader:
                # Construct properties JSON
                properties = {
                    "ingredients": row.get("ingredients", ""),
                    "benefits": row.get("benefits", ""),
                    "skin_match_score": {
                        "dry": int(float(row.get("match_dry", 0))) if row.get("match_dry") else 0,
                        "oily": int(float(row.get("match_oily", 0))) if row.get("match_oily") else 0,
                        "normal": int(float(row.get("match_normal", 0))) if row.get("match_normal") else 0
                    }
                }

                # Handle image path fallback and extension conversion
                img_path = row.get("img_path", "").strip()
                if not img_path or img_path.lower() == "null":
                    img_path = "product_ice"
                else:
                    # Normalize path separators
                    img_path = img_path.replace("\\", "/")
                    
                    # Only process local paths (not http/https)
                    if not img_path.startswith("http://") and not img_path.startswith("https://"):
                        # If just a filename, assume it's in product_ice
                        if "/" not in img_path:
                            img_path = f"product_ice/{img_path}"
                        
                        # Replace .png/.jpg/.jpeg extensions with .webp
                        base, ext = os.path.splitext(img_path)
                        if ext.lower() in ['.png', '.jpg', '.jpeg']:
                            img_path = f"{base}.webp"

                product_data = {
                    "name": row.get("name"),
                    "brand": row.get("brand"),
                    "price": float(row.get("price", 0)) if row.get("price") else 0.0,
                    "describe": row.get("describe"),
                    "img_path": img_path,
                    "target_skin_type": row.get("target_skin_type"),
                    "product_type": row.get("product_type"),
                    "shopee_url": row.get("shopee_url"),
                    "lazada_url": row.get("lazada_url"),
                    "properties": properties
                }
                products_data.append(product_data)

    except FileNotFoundError:
        print(f"Error: CSV file not found at {csv_path}")
        return
    except Exception as e:
        print(f"Error reading CSV: {e}")
        return

    print(f"Seeding {len(products_data)} products...")

    for p in products_data:
        product = Product(
            name=p["name"],
            brand=p["brand"],
            describe=p["describe"],
            price=p["price"],
            img_path=p["img_path"], # Already normalized or defaulted
            target_skin_type=p["target_skin_type"],
            product_type=p["product_type"],
            shopee_url=p["shopee_url"],
            lazada_url=p["lazada_url"],
            properties=p["properties"]
        )
        try:
            db.add(product)
            db.commit() # Commit each product to see which one fails, or batch them but catch error
        except Exception as e:
            print(f"❌ Error adding product '{p['name']}': {e}")
            db.rollback()

    # db.commit() # Already committed in loop for debugging
    print(f"✅ Seeding process completed.")
    db.close()

if __name__ == "__main__":
    print("🚀 Starting seeding script...")
    try:
        seed_products()
    except Exception:
        import traceback
        with open("error_log.txt", "w", encoding="utf-8") as f:
            traceback.print_exc(file=f)
        traceback.print_exc()
    print("🏁 Script finished.")
