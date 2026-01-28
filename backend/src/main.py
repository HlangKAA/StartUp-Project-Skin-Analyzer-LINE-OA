import os
import sys
from typing import List

# Add the project root to sys.path to ensure imports work correctly
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI, Request, HTTPException, Header, UploadFile, File, Form, Depends
from fastapi.middleware.cors import CORSMiddleware
from linebot import LineBotApi, WebhookHandler
from linebot.exceptions import InvalidSignatureError
from linebot.models import MessageEvent, TextMessage, TextSendMessage, ImageMessage
from dotenv import load_dotenv
from sqlalchemy.orm import Session

# Local imports
from src.skin_classifier import classifier
from src.database import engine, get_db, Base
from src.models import User, AnalysisResult
from src import recommender

# Load environment variables
load_dotenv()

# Create Database Tables
Base.metadata.create_all(bind=engine)

app = FastAPI()

# Add CORS Middleware to allow requests from LIFF (frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace * with your specific frontend domain/LIFF URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# LINE API Credentials
CHANNEL_SECRET = os.getenv("CHANNEL_SECRET")
CHANNEL_ACCESS_TOKEN = os.getenv("CHANNEL_ACCESS_TOKEN")

if not CHANNEL_SECRET or not CHANNEL_ACCESS_TOKEN:
    print("CRITICAL WARNING: LINE Channel Secret or Access Token not set in .env file.")

line_bot_api = LineBotApi(CHANNEL_ACCESS_TOKEN)
handler = WebhookHandler(CHANNEL_SECRET)

@app.get("/")
def root():
    return {"status": "ok", "message": "Skin Analyzer Backend is running (with DB support)"}

@app.post("/callback")
async def callback(request: Request, x_line_signature: str = Header(None)):
    """
    Webhook verification endpoint for LINE.
    """
    body = await request.body()
    body_decoded = body.decode("utf-8")
    
    try:
        handler.handle(body_decoded, x_line_signature)
    except InvalidSignatureError:
        raise HTTPException(status_code=400, detail="Invalid signature")
    
    return "OK"

# --- API Endpoints for Frontend (LIFF) ---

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
        # 1. Read image bytes
        image_bytes = await file.read()
        
        # 2. Predict Skin Type
        prediction = classifier.predict(image_bytes)
        skin_type = prediction['skin_type']
        confidence_score = prediction['confidence']
        
        # 3. Get Recommendations
        products = recommender.get_recommendations(skin_type)
        
        # 4. Save to Database
        # 4a. Get or Create User
        user = db.query(User).filter(User.line_user_id == line_user_id).first()
        if not user:
            user = User(line_user_id=line_user_id)
            db.add(user)
            db.commit()
            db.refresh(user)
            
        # 4b. Create Analysis Result
        # Note: We are not saving the image file to disk here to keep it simple for now (Stateless image processing)
        # In a real app, you might want to upload to S3/Cloud Storage and save the URL.
        result = AnalysisResult(
            user_id=user.id,
            skin_type=skin_type,
            confidence_score=confidence_score,
            recommendations=products
        )
        db.add(result)
        db.commit()
        db.refresh(result)
        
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

@app.get("/api/history/{line_user_id}")
def get_user_history(line_user_id: str, db: Session = Depends(get_db)):
    """
    Get past analysis results for a specific user.
    """
    user = db.query(User).filter(User.line_user_id == line_user_id).first()
    if not user:
        return {"history": []}
    
    # Sort by latest first
    results = db.query(AnalysisResult).filter(AnalysisResult.user_id == user.id).order_by(AnalysisResult.created_at.desc()).all()
    
    history_data = []
    for r in results:
        history_data.append({
            "id": r.id,
            "skin_type": r.skin_type,
            "created_at": r.created_at,
            "recommendations": r.recommendations
        })
        
    return {"history": history_data}

# --- LINE Message Handlers ---

@handler.add(MessageEvent, message=ImageMessage)
def handle_image_message(event):
    """
    Handle Image messages: Download image -> Predict -> Reply
    Kept for backward compatibility with the Chatbot mode.
    """
    message_id = event.message.id
    
    try:
        # Get image content from LINE
        message_content = line_bot_api.get_message_content(message_id)
        image_bytes = message_content.content
        
        # Run inference
        skin_type = classifier.predict(image_bytes)
        
        # Reply to user
        reply_text = f"ผลการวิเคราะห์สภาพผิวของคุณคือ: {skin_type}"
        
        line_bot_api.reply_message(
            event.reply_token,
            TextSendMessage(text=reply_text)
        )
    except Exception as e:
        print(f"Error handling image: {e}")
        line_bot_api.reply_message(
            event.reply_token,
            TextSendMessage(text="ขออภัย ระบบเกิดข้อผิดพลาดในการประมวลผลรูปภาพ")
        )

@handler.add(MessageEvent, message=TextMessage)
def handle_text_message(event):
    """
    Handle Text messages: Promote image sending
    """
    instruction_text = "สวัสดีครับ! กรุณาส่งรูปภาพใบหน้า (Selfie) ของคุณมาเพื่อให้ AI วิเคราะห์สภาพผิวได้เลยครับ หรือกดเมนูเพื่อเปิด Web App"
    line_bot_api.reply_message(
        event.reply_token,
        TextSendMessage(text=instruction_text)
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
