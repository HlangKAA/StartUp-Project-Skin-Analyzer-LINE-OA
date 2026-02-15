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
    # Clear existing data
    print("Clearing existing data...")
    try:
        # Try TRUNCATE first (faster and resets IDs)
        # CASCADE is needed because of Foreign Keys in favorites
        db.execute(text("TRUNCATE TABLE products CASCADE"))
        db.commit()
        print("Existing products truncated.")
    except Exception as e:
        print(f"TRUNCATE failed: {e}. Falling back to DELETE.")
        db.rollback()
        
        # Fallback: Delete favorites first
        db.execute(text("DELETE FROM favorites"))
        db.commit()
        
        # Then delete products
        db.query(Product).delete()
        db.commit()
        print("Existing products deleted.")
    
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
                        
                        # Replace .png/.jpg/.jpeg/.gif/.bmp/.tiff extensions with .webp
                        base, ext = os.path.splitext(img_path)
                        if not ext or ext.lower() in ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.tiff', '.tif']:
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

    import time
    count = 0
    for p in products_data:
        try:
             # Create product
            product = Product(
                name=p["name"],
                brand=p["brand"],
                describe=p["describe"],
                price=p["price"],
                img_path=p["img_path"],
                target_skin_type=p["target_skin_type"],
                product_type=p["product_type"],
                shopee_url=p["shopee_url"],
                lazada_url=p["lazada_url"],
                properties=p["properties"]
            )
            db.add(product)
            db.commit()
            count += 1
            if count % 10 == 0:
                print(f"Seeded {count} products...")
            time.sleep(0.1) # Gentle pace
        except Exception as ignored:
            print(f"Failed to seed product {p['name']}: {ignored}")
            db.rollback()

    print(f"✅ Seeding process completed. Total seeded: {count}")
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
