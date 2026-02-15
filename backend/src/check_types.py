
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.database import SessionLocal
from src.models import Product
from sqlalchemy import func

def check_categories():
    db = SessionLocal()
    # Query distinct product types
    types = db.query(Product.product_type, func.count(Product.id)).group_by(Product.product_type).all()
    
    print("----- Current Product Types in DB -----")
    for t, count in types:
        print(f"'{t}': {count} items")
    print("---------------------------------------")
    db.close()

if __name__ == "__main__":
    check_categories()
