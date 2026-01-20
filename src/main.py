import os
import sys

# Add the project root to sys.path to ensure imports work correctly
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI, Request, HTTPException, Header, UploadFile, File
from fastapi.responses import HTMLResponse
from linebot import LineBotApi, WebhookHandler
from linebot.exceptions import InvalidSignatureError
from linebot.models import MessageEvent, TextMessage, TextSendMessage, ImageMessage
from dotenv import load_dotenv
from src.skin_classifier import classifier

# Load environment variables
load_dotenv()

app = FastAPI()

# LINE API Credentials
CHANNEL_SECRET = os.getenv("CHANNEL_SECRET")
CHANNEL_ACCESS_TOKEN = os.getenv("CHANNEL_ACCESS_TOKEN")

if not CHANNEL_SECRET or not CHANNEL_ACCESS_TOKEN:
    print("CRITICAL WARNING: LINE Channel Secret or Access Token not set in .env file.")

line_bot_api = LineBotApi(CHANNEL_ACCESS_TOKEN)
handler = WebhookHandler(CHANNEL_SECRET)

@app.get("/")
def root():
    return {"status": "ok", "message": "Skin Analyzer Backend is running"}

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

@handler.add(MessageEvent, message=ImageMessage)
def handle_image_message(event):
    """
    Handle Image messages: Download image -> Predict -> Reply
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
        # In the future, we can send Flex Messages with skincare routines here based on skin_type
        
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
    # Simple echo or instruction
    instruction_text = "สวัสดีครับ! กรุณาส่งรูปภาพใบหน้า (Selfie) ของคุณมาเพื่อให้ AI วิเคราะห์สภาพผิวได้เลยครับ"
    line_bot_api.reply_message(
        event.reply_token,
        TextSendMessage(text=instruction_text)
    )

# --- WEB INTERFACE FOR LOCAL TESTING ---
@app.get("/test", response_class=HTMLResponse)
async def test_page():
    return """
    <html>
        <head>
            <title>Skin Analyzer Test</title>
            <style>
                body { font-family: sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; text-align: center; }
                .container { border: 2px dashed #ccc; padding: 40px; border-radius: 10px; background-color: #f9f9f9; }
                button { padding: 10px 20px; font-size: 16px; background-color: #06c755; color: white; border: none; border-radius: 5px; cursor: pointer; }
                h1 { color: #333; }
            </style>
        </head>
        <body>
            <h1>🧪 Skin Analyzer Testing Zone</h1>
            <p>Upload an image to test the AI immediately (No LINE required yet).</p>
            <div class="container">
                <form action="/test/predict" method="post" enctype="multipart/form-data">
                    <input type="file" name="file" accept="image/*" required>
                    <br><br>
                    <button type="submit">Analyze Skin</button>
                </form>
            </div>
        </body>
    </html>
    """

@app.post("/test/predict", response_class=HTMLResponse)
async def test_predict(file: UploadFile = File(...)):
    contents = await file.read()
    result = classifier.predict(contents)
    
    return f"""
    <html>
        <head>
            <title>Analysis Result</title>
             <style>
                body {{ font-family: sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; text-align: center; }}
                .result-box {{ background-color: #e8f5e9; padding: 30px; border-radius: 10px; margin-top: 20px; border: 1px solid #c8e6c9; }}
                h2 {{ color: #06c755; font-size: 2.5em; margin: 0; }}
                p {{ color: #555; }}
                .btn {{ display: inline-block; margin-top: 20px; padding: 10px 20px; background: #333; color: white; text-decoration: none; border-radius: 5px; }}
            </style>
        </head>
        <body>
            <h1>Analysis Result</h1>
            <div class="result-box">
                <p>The AI predicts your skin type is:</p>
                <h2>{result}</h2>
            </div>
            <br>
            <a href="/test" class="btn">Try Another Image</a>
        </body>
    </html>
    """

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
