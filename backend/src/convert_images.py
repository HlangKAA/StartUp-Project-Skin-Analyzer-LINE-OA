
import os
from PIL import Image
import sys

def convert_images_to_webp(directory):
    """
    Recursively converts all PNG images in a directory to WebP format.
    Deletes the original PNG file after successful conversion.
    """
    print(f"Starting conversion in: {directory}")
    count = 0
    saved_size = 0
    
    for root, dirs, files in os.walk(directory):
        for file in files:
            ext = os.path.splitext(file)[1].lower()
            if ext in [".png", ".jpg", ".jpeg", ".gif", ".bmp", ".tiff", ".tif"]:
                image_path = os.path.join(root, file)
                file_name_without_ext = os.path.splitext(image_path)[0]
                webp_path = f"{file_name_without_ext}.webp"
                
                try:
                    # Open image
                    with Image.open(image_path) as img:
                        # Calculate original size
                        original_size = os.path.getsize(image_path)
                        
                        # Convert to RGB (in case of RGBA PNGs, though WebP supports transparency, 
                        # sometimes it's cleaner to handle mode. But for transparent PNGs, 'RGBA' is fine)
                        # WebP supports RGBA, so we don't strictly need to convert to RGB unless we want to drop alpha.
                        # We'll keep it simple and just save as webp.
                        
                        img.save(webp_path, "WEBP", quality=80)
                        
                        # Calculate new size
                        new_size = os.path.getsize(webp_path)
                        
                        saved = original_size - new_size
                        saved_size += saved
                        
                        print(f"✅ Converted: {file} -> .webp (Saved {saved/1024:.2f} KB)")
                        count += 1
                        
                    # Remove original file
                    os.remove(image_path)
                    
                except Exception as e:
                    print(f"❌ Failed to convert {file}: {e}")

    print("-" * 30)
    print(f"Conversion Complete!")
    print(f"Total Images: {count}")
    print(f"Total Space Saved: {saved_size / (1024*1024):.2f} MB")

if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    target_dirs = [
        os.path.join(base_dir, "static", "pic_products"),
        os.path.join(base_dir, "static", "product_ice"),
        os.path.join(base_dir, "static", "LMNSkincare")
    ]
    
    for d in target_dirs:
        if os.path.exists(d):
            convert_images_to_webp(d)
        else:
            print(f"Directory not found: {d}")
