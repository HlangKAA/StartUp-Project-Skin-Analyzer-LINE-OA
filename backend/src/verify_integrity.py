
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.database import SessionLocal
from src.models import Product

def verify_integrity():
    db = SessionLocal()
    products = db.query(Product).all()
    
    missing_count = 0
    total_count = 0
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) # backend/src/.. -> backend
    static_dir = os.path.join(base_dir, "static")
    
    print(f"Checking images in: {static_dir}")
    print("-" * 30)

    for p in products:
        if p.img_path:
            # Handle http
            if p.img_path.startswith("http"):
                continue
                
            # Construct full path
            full_path = os.path.join(static_dir, p.img_path.replace("/", os.sep))
            
            if not os.path.exists(full_path):
                print(f"❌ Missing: {p.name}")
                print(f"   DB Path: {p.img_path}")
                print(f"   Full Path: {full_path}")
                missing_count += 1
            else:
                 # print(f"✅ Found: {p.name}")
                 pass
            total_count += 1
                
    print("-" * 30)
    print(f"Total Checked: {total_count}")
    print(f"Missing Files: {missing_count}")
    
    with open("missing_files.txt", "w", encoding="utf-8") as f:
         for p in products:
            if p.img_path and not p.img_path.startswith("http"):
                full_path = os.path.join(static_dir, p.img_path.replace("/", os.sep))
                if not os.path.exists(full_path):
                    f.write(f"{p.img_path}|{p.name}\n")
    
    db.close()

if __name__ == "__main__":
    verify_integrity()
