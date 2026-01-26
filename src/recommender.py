def get_recommendations(skin_type: str):
    """
    Returns a list of recommended products based on skin type.
    This is a basic rule-based implementation. 
    In the future, this could query a product database.
    """
    skin_type = skin_type.lower()
    
    products = []
    
    if "dry" in skin_type:
        products = [
            {
                "id": 1,
                "name": "Hydrating Moisture Cream",
                "brand": "Skin Care Pro",
                "price": 450,
                "image_url": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=300",
                "description": "Deep hydration for dry skin."
            },
            {
                "id": 2,
                "name": "Gentle Cleansing Milk",
                "brand": "PureFace",
                "price": 320,
                "image_url": "https://images.unsplash.com/photo-1556228720-1967406674c1?auto=format&fit=crop&q=80&w=300",
                "description": "Cleans without stripping oils."
            }
        ]
    elif "oily" in skin_type:
        products = [
            {
                "id": 3,
                "name": "Oil-Free Matte Gel",
                "brand": "ClearSkin",
                "price": 390,
                "image_url": "https://images.unsplash.com/photo-1629198688000-71f23e745b6e?auto=format&fit=crop&q=80&w=300",
                "description": "Controls shine and minimizes pores."
            },
            {
                "id": 4,
                "name": "Salicylic Acid Cleanser",
                "brand": "DermaFix",
                "price": 280,
                "image_url": "https://images.unsplash.com/photo-1556228578-8d85f5509549?auto=format&fit=crop&q=80&w=300",
                "description": "Exfoliates and unclogs pores."
            }
        ]
    else: # Normal or other
        products = [
            {
                "id": 5,
                "name": "Daily Balance Moisturizer",
                "brand": "EverydayGlow",
                "price": 350,
                "image_url": "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&q=80&w=300",
                "description": "Maintains natural moisture balance."
            },
             {
                "id": 6,
                "name": "Brightening Vitamin C Serum",
                "brand": "Glow & Fresh",
                "price": 590,
                "image_url": "https://images.unsplash.com/photo-1620916297397-a4a5402a3c6c?auto=format&fit=crop&q=80&w=300",
                "description": "Radiance booster for all skin types."
            }
        ]
        
    return products
