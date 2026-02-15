import os
import sys
from typing import List

# Add the project root to sys.path to ensure imports work correctly
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI, Request, HTTPException, Header, UploadFile, File, Form, Depends, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from datetime import date
from typing import Optional

# Local imports
from src.skin_classifier import classifier
from src.face_detector import check_face
from src.database import engine, get_db, Base, SessionLocal
from src.database import engine, get_db, Base, SessionLocal
from src.models import User, AnalysisResult, Product, Favorite, Feedback
from src import recommender

# Import LINE handlers from separated module
from src.line_handlers import handler, line_bot_api, send_flex_to_user

# Load environment variables
load_dotenv()

# Create Database Tables
Base.metadata.create_all(bind=engine)

app = FastAPI()

# Mount static folder for product images
app.mount("/static", StaticFiles(directory="static"), name="static")

# Add CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



print("------------ BACKEND STARTING - VERSION 2.0 ------------")

@app.get("/debug")
def debug_files():
    """List all files in static directory"""
    files = []
    for root, dirs, filenames in os.walk("static"):
        for filename in filenames:
            files.append(os.path.join(root, filename))
    return {
        "status": "ok",
        "cwd": os.getcwd(),
        "files": files,
        "exists_static": os.path.exists("static"),
        "exists_pic_products": os.path.exists("static/pic_products")
    }

@app.get("/")
def root():
    return {"status": "ok", "message": "Skin Analyzer Backend is running"}

@app.post("/callback")
async def callback(request: Request, x_line_signature: str = Header(None)):
    """
    Webhook endpoint for LINE.
    """
    body = await request.body()
    body_decoded = body.decode("utf-8")
    
    from linebot.exceptions import InvalidSignatureError
    try:
        handler.handle(body_decoded, x_line_signature)
    except InvalidSignatureError:
        raise HTTPException(status_code=400, detail="Invalid signature")
    
    return "OK"

# --- Request Schemas ---

class UserUpdate(BaseModel):
    display_name: Optional[str] = None
    picture_url: Optional[str] = None
    gender: Optional[str] = None
    birth_date: Optional[date] = None

class FavoriteRequest(BaseModel):
    line_user_id: str
    product_id: int

class FeedbackCreate(BaseModel):
    line_user_id: str
    accuracy_rating: int
    usability_rating: int
    speed_rating: int
    liked_most: Optional[str] = None
    problems: Optional[str] = None
    feature_request: Optional[str] = None

# --- API Endpoints ---

@app.post("/api/analyze")
async def analyze_skin(
    file: UploadFile = File(...),
    line_user_id: str = Form(...),
    db: Session = Depends(get_db)
):
    """
    Analyze uploaded image, save result to DB, and return result + products.
    """
    try:
        print(f"Processing API request for line_user_id: {line_user_id}")
        
        # 1. Read image bytes
        image_bytes = await file.read()
        
        # 2. Check for face using OpenCV
        face_result = check_face(image_bytes)
        if face_result == "no_face":
            raise HTTPException(status_code=400, detail="no_face_detected")
        elif face_result == "multiple_faces":
            raise HTTPException(status_code=400, detail="multiple_faces_detected")
        
        # 3. Predict Skin Type
        prediction = classifier.predict(image_bytes)
        skin_type = prediction['skin_type']
        confidence_score = prediction['confidence']
        
        # 3. Get Recommendations
        products = recommender.get_recommendations(skin_type, db)
        
        # 4. Get or Create User
        user = db.query(User).filter(User.line_user_id == line_user_id).first()
        if not user:
            print(f"User {line_user_id} not found, creating new user.")
            user = User(line_user_id=line_user_id)
            db.add(user)
            db.commit()
            db.refresh(user)
            
        # 5. Create Analysis Result
        result = AnalysisResult(
            user_id=user.id,
            skin_type=skin_type,
            confidence_score=confidence_score,
            recommendations=products
        )
        db.add(result)
        db.commit()
        db.refresh(result)
        print(f"✅ Saved AnalysisResult ID: {result.id}")
        
        return {
            "success": True,
            "skin_type": skin_type,
            "confidence": confidence_score,
            "recommendations": products,
            "result_id": result.id
        }

    except Exception as e:
        print(f"Error in /api/analyze: {e}")
        raise HTTPException(status_code=500, detail=str(e))

from fastapi import BackgroundTasks

@app.post("/api/send-flex-result")
async def send_flex_result(
    background_tasks: BackgroundTasks,
    line_user_id: str = Form(...),
    skin_type: str = Form(...),
    confidence: float = Form(...),
    result_id: int = Form(...)
):
    """
    Send Flex Message with analysis result to user via LINE push message (Background Task).
    """
    try:
        # Offload sending to background task for instant response
        background_tasks.add_task(send_flex_to_user, line_user_id, skin_type, confidence, result_id)
        return {"success": True, "message": "Flex message queued"}
    
    except Exception as e:
        print(f"Error queueing flex message: {e}")
        # Even if queueing fails, we might want to return 500
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/history/{line_user_id}")
def get_user_history(line_user_id: str, db: Session = Depends(get_db)):
    """
    Get past analysis results for a specific user.
    """
    user = db.query(User).filter(User.line_user_id == line_user_id).first()
    if not user:
        return {"history": []}
    
    results = db.query(AnalysisResult).filter(
        AnalysisResult.user_id == user.id
    ).order_by(AnalysisResult.created_at.desc()).all()
    
    history_data = []
    for r in results:
        history_data.append({
            "id": r.id,
            "skin_type": r.skin_type,
            "created_at": r.created_at,
            "recommendations": r.recommendations
        })
        
    return {"history": history_data}

@app.get("/api/user/{line_user_id}")
def get_user_profile(line_user_id: str, db: Session = Depends(get_db)):
    """
    Get user profile details.
    """
    user = db.query(User).filter(User.line_user_id == line_user_id).first()
    if not user:
        # Return default structure if user not found yet
        return {
            "line_user_id": line_user_id,
            "display_name": None,
            "picture_url": None,
            "status_message": None,
            "gender": None,
            "birth_date": None
        }
    
    return {
        "id": user.id,
        "line_user_id": user.line_user_id,
        "display_name": user.display_name,
        "picture_url": user.picture_url,
        "status_message": user.status_message,
        "gender": user.gender,
        "birth_date": user.birth_date
    }

@app.put("/api/user/{line_user_id}")
def update_user_profile(
    line_user_id: str, 
    profile: UserUpdate, 
    db: Session = Depends(get_db)
):
    """
    Update user profile details.
    """
    user = db.query(User).filter(User.line_user_id == line_user_id).first()
    
    # If user doesn't exist, create one (lazy creation)
    if not user:
        user = User(line_user_id=line_user_id)
        db.add(user)
        db.commit()
        db.refresh(user)
    
    # Update fields if provided
    if profile.display_name is not None:
        user.display_name = profile.display_name
    if profile.picture_url is not None:
        user.picture_url = profile.picture_url
    if profile.gender is not None:
        user.gender = profile.gender
    if profile.birth_date is not None:
        user.birth_date = profile.birth_date
        
    db.commit()
    db.refresh(user)
    
    return {
        "success": True,
        "user": {
            "id": user.id,
            "line_user_id": user.line_user_id,
            "display_name": user.display_name,
            "picture_url": user.picture_url,
            "gender": user.gender,
            "birth_date": user.birth_date
        }
    }

# --- Product API Endpoints ---

def product_to_dict(p: Product):
    """Convert Product model to dict"""
    return {
        "id": p.id,
        "name": p.name,
        "brand": p.brand,
        "describe": p.describe,
        "properties": p.properties,
        "price": p.price,
        "image_url": f"/static/{p.img_path}" if p.img_path else None,
        "target_skin_type": p.target_skin_type,
        "product_type": p.product_type,
        "shopee_url": p.shopee_url,
        "lazada_url": p.lazada_url
    }

@app.get("/api/products")
def get_all_products(db: Session = Depends(get_db)):
    """Get all products"""
    products = db.query(Product).all()
    return {"products": [product_to_dict(p) for p in products]}

@app.get("/api/products/skin-type/{skin_type}")
def get_products_by_skin_type(skin_type: str, db: Session = Depends(get_db)):
    """Get products recommended for a skin type"""
    skin_type_lower = skin_type.lower()
    products = db.query(Product).filter(
        (Product.target_skin_type == skin_type_lower) | 
        (Product.target_skin_type == "all")
    ).all()
    return {"products": [product_to_dict(p) for p in products]}

@app.get("/api/products/{product_id}")
def get_product(product_id: int, db: Session = Depends(get_db)):
    """Get single product by ID"""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product_to_dict(product)

# --- Favorites API Endpoints ---

@app.get("/api/favorites/{line_user_id}")
def get_user_favorites(line_user_id: str, db: Session = Depends(get_db)):
    """Get list of favorite product IDs for a user"""
    user = db.query(User).filter(User.line_user_id == line_user_id).first()
    if not user:
        return {"favorites": []}
    
    favorites = db.query(Favorite).filter(Favorite.user_id == user.id).all()
    return {"favorites": [f.product_id for f in favorites]}

@app.post("/api/favorites")
def add_favorite(req: FavoriteRequest, db: Session = Depends(get_db)):
    """Add a product to favorites"""
    user = db.query(User).filter(User.line_user_id == req.line_user_id).first()
    if not user:
        # Auto-create user if strictly needed, or raise 404
        user = User(line_user_id=req.line_user_id)
        db.add(user)
        db.commit()
        db.refresh(user)
    
    # Check if already exists
    existing = db.query(Favorite).filter(
        Favorite.user_id == user.id,
        Favorite.product_id == req.product_id
    ).first()
    
    if existing:
        return {"success": True, "message": "Already in favorites"}
    
    new_fav = Favorite(user_id=user.id, product_id=req.product_id)
    db.add(new_fav)
    db.commit()
    
    return {"success": True, "message": "Added to favorites"}

@app.delete("/api/favorites/{line_user_id}/{product_id}")
def remove_favorite(line_user_id: str, product_id: int, db: Session = Depends(get_db)):
    """Remove a product from favorites"""
    user = db.query(User).filter(User.line_user_id == line_user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    fav = db.query(Favorite).filter(
        Favorite.user_id == user.id, 
        Favorite.product_id == product_id
    ).first()
    
    if fav:
        db.delete(fav)
        db.commit()
        return {"success": True, "message": "Removed from favorites"}
    
    return {"success": False, "message": "Favorite not found"}

# --- Feedback API Endpoint ---

@app.post("/api/feedback")
def submit_feedback(data: FeedbackCreate, db: Session = Depends(get_db)):
    """Submit user feedback with ratings and comments."""
    user = db.query(User).filter(User.line_user_id == data.line_user_id).first()
    user_id = user.id if user else None

    feedback = Feedback(
        user_id=user_id,
        line_user_id=data.line_user_id,
        accuracy_rating=data.accuracy_rating,
        usability_rating=data.usability_rating,
        speed_rating=data.speed_rating,
        liked_most=data.liked_most,
        problems=data.problems,
        feature_request=data.feature_request,
    )
    db.add(feedback)
    db.commit()
    db.refresh(feedback)

    return {"success": True, "feedback_id": feedback.id}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
