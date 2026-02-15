
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.database import SessionLocal
from src.models import Product

def verify_images():
    db = SessionLocal()
    products = db.query(Product).all()
    
    webp_count = 0
    png_count = 0
    other_count = 0
    
    print("----- Verifying Image Paths -----")
    for p in products:
        if p.img_path:
            if p.img_path.endswith(".webp"):
                webp_count += 1
            elif p.img_path.endswith(".png"):
                png_count += 1
                print(f"⚠️  Still PNG: {p.name} - {p.img_path}")
            else:
                other_count += 1
                # print(f"Other: {p.name} - {p.img_path}")
                
    print("-" * 30)
    print(f"Total Products: {len(products)}")
    print(f"WebP Images: {webp_count}")
    print(f"PNG Images: {png_count}")
    print(f"Other (e.g. product_ice default or http): {other_count}")
    
    db.close()

if __name__ == "__main__":
    verify_images()
