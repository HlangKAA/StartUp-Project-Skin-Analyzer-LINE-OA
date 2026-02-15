
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.database import SessionLocal
from src.models import Product
from sqlalchemy import func

def check_dupes():
    db = SessionLocal()
    
    # Check total count
    total = db.query(Product).count()
    print(f"Total Products: {total}")
    
    # Check for duplicates by name
    dupes = db.query(Product.name, func.count(Product.id)).group_by(Product.name).having(func.count(Product.id) > 1).all()
    
    if dupes:
        print(f"Found {len(dupes)} duplicate names:")
        for name, count in dupes:
            print(f"- '{name}' ({count} times)")
            # Show details
            products = db.query(Product).filter(Product.name == name).all()
            for p in products:
                print(f"  ID: {p.id}, Img: {p.img_path}")
    else:
        print("No duplicates found by name.")
        
    db.close()

if __name__ == "__main__":
    check_dupes()
