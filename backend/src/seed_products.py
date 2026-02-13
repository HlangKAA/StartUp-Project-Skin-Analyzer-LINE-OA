"""
Product Seeder Script
Seeds the database with products from backend/src/data/products.csv.
Run: python -m src.seed_products  (from backend/ directory)
"""
import sys
import os
import csv
import json

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.database import SessionLocal
from src.models import Product

def seed_products():
    db = SessionLocal()

    count = db.query(Product).count()
    if count > 0:
        print(f"Products table already has {count} items. Clearing for re-seed...")
        db.query(Product).delete()
        db.commit()
    
    # Alter table to support longer URLs (Text type) - works on both PostgreSQL and MySQL
    try:
        from sqlalchemy import text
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
    csv_path = os.path.join(os.path.dirname(__file__), "data", "products.csv")
    print(f"Reading products from {csv_path}...")

    products_data = []
    
    try:
        with open(csv_path, mode='r', encoding='utf-8') as csv_file:
            # Check if the file has a header
            sample = csv_file.read(1024)
            csv_file.seek(0)
            has_header = csv.Sniffer().has_header(sample)
            
            reader = csv.DictReader(csv_file) if has_header else csv.reader(csv_file)
            
            if not has_header:
                print("Error: CSV file must have a header row matching the database columns.")
                return

            for row in reader:
                # Construct properties JSON
                properties = {
                    "ingredients": row.get("ingredients", ""),
                    "benefits": row.get("benefits", ""),
                    "skin_match_score": {
                        "dry": int(row.get("match_dry", 0)) if row.get("match_dry") else 0,
                        "oily": int(row.get("match_oily", 0)) if row.get("match_oily") else 0,
                        "normal": int(row.get("match_normal", 0)) if row.get("match_normal") else 0
                    }
                }

                product_data = {
                    "name": row.get("name"),
                    "brand": row.get("brand"),
                    "price": float(row.get("price", 0)) if row.get("price") else 0.0,
                    "describe": row.get("describe"),
                    "img_path": row.get("img_path"),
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
            img_path=p["img_path"].replace("\\", "/"), # Fix path separators if needed
            target_skin_type=p["target_skin_type"],
            product_type=p["product_type"],
            shopee_url=p["shopee_url"],
            lazada_url=p["lazada_url"],
            properties=p["properties"]
        )
        db.add(product)

    db.commit()
    print(f"✅ Inserted {len(products_data)} products successfully!")
    db.close()

if __name__ == "__main__":
    seed_products()
