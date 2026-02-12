import sys
import os
import json

# Add backend to path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from src.database import SessionLocal
from src import recommender
from src import line_handlers

def verify_recommendations():
    print("\n--- Verifying Recommendations ---")
    db = SessionLocal()
    try:
        # Test for "oily" skin
        print("Testing for 'oily' skin:")
        products = recommender.get_recommendations("oily", db)
        categories_found = set()
        for p in products:
            print(f"- {p['name']} ({p.get('brand', 'Unknown')})")
            # Simple heuristic to guess category from name/description for verification
            name_lower = p['name'].lower()
            if 'sun' in name_lower or 'spf' in name_lower:
                categories_found.add('sunscreen')
            elif 'cleanser' in name_lower or 'wash' in name_lower:
                categories_found.add('cleanser')
            elif 'moist' in name_lower or 'lotion' in name_lower or 'cream' in name_lower:
                categories_found.add('moisturizer')
            elif 'serum' in name_lower:
                categories_found.add('serum')
        
        print(f"Categories found: {categories_found}")
        if 'sunscreen' in categories_found:
            print("[OK] Sunscreen found!")
        else:
            print("[FAIL] Sunscreen MISSING!")
            
    finally:
        db.close()

def verify_flex_messages():
    print("\n--- Verifying Flex Messages ---")
    
    # Mock products with mixed URL types
    mock_products = [
        {"name": "Local Image Product", "price": 100, "image_url": "/static/test.jpg"},
        {"name": "Remote Image Product", "price": 200, "image_url": "https://example.com/2.jpg"}
    ]
    
    # Test Analysis Flex
    try:
        # Mock product - not used in this design but passed anyway
        mock_products = []
        
        flex = line_handlers.build_analysis_flex_message("oily", 85.5, mock_products, 123)
        flex_dict = flex.as_json_dict()
        print("[OK] Analysis Flex Message built successfully")
        
        # Check structure
        main_container = flex_dict['contents']
        if main_container['type'] == 'bubble':
            print("[OK] Verified usage of Single Bubble layout")
        
        # Check for Pink Header (User's Design)
        body_contents = main_container['body']['contents']
        header_box = body_contents[0]
        if header_box.get('backgroundColor') == '#F48FB1':
             print(f"[OK] Verified Pink Header Bar present")
        else:
             print(f"[FAIL] Expected Pink Header (#F48FB1), got: {header_box.get('backgroundColor')}")

        # Check for Postback Button
        content_box = body_contents[1]
        button = content_box['contents'][-1] # Last item is button
        if button['type'] == 'button' and button['action']['type'] == 'postback':
            print(f"[OK] Verified Postback Button present: {button['action']['data']}")
        else:
            print("[FAIL] Postback button not found")

    except Exception as e:
        import traceback
        print(f"[FAIL] Error building Analysis Flex: {e}")
        traceback.print_exc()

    # Test Routine Flex for different skin types
    # Test Routine Flex for different skin types
    print("\n--- Testing Routine Flex ---")
    
    # Test 1: Oily Skin (Expect 'ผิวมัน')
    try:
        routine = line_handlers.build_routine_flex_message("oily")
        routine_json = str(routine.as_json_dict())
        if "ขั้นตอนดูแลผิวสำหรับผิวมัน" in routine_json:
            print("[OK] Routine Flex for 'oily' built successfully with Thai Header.")
        else:
            print("[FAIL] Expected Thai header 'ขั้นตอนดูแลผิวสำหรับผิวมัน', got something else.")
    except Exception as e:
        print(f"[FAIL] Error building Routine Flex for oily: {e}")

    # Test 2: Dry Skin (Expect 'ผิวแห้ง')
    try:
        routine = line_handlers.build_routine_flex_message("dry")
        routine_json = str(routine.as_json_dict())
        if "ขั้นตอนดูแลผิวสำหรับผิวแห้ง" in routine_json:
            print("[OK] Routine Flex for 'dry' built successfully with Thai Header.")
        else:
            print("[FAIL] Expected Thai header 'ขั้นตอนดูแลผิวสำหรับผิวแห้ง', got something else.")
    except Exception as e:
        print(f"[FAIL] Error building Routine Flex for dry: {e}")

if __name__ == "__main__":
    verify_recommendations()
    verify_flex_messages()
