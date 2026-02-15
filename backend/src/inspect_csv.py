
import csv
import sys

def inspect_csv():
    try:
        with open('backend/src/data/products-s.csv', encoding='utf-8-sig') as f:
            reader = csv.DictReader(f)
            print(f"Columns: {reader.fieldnames}")
            for row in reader:
                if 'HYBRID' in row.get('name', ''):
                    print(f"Product Name: '{row.get('name')}'")
                    print(f"Image Path: '{row.get('img_path')}'")
                    print(f"Image Path Hex: {[hex(ord(c)) for c in row.get('img_path', '')]}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    inspect_csv()
