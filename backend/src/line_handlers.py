"""
LINE Handlers Module
Handles all LINE webhook events: Image, Text, and Postback messages
"""
import os
from datetime import datetime

from linebot import LineBotApi, WebhookHandler
from linebot.models import (
    MessageEvent, TextMessage, TextSendMessage, ImageMessage,
    FlexSendMessage, PostbackEvent
)
from dotenv import load_dotenv

from src.ai_chat import get_chat_response
from src import recommender
from src.database import SessionLocal

# Load environment variables
load_dotenv()

# LINE API Credentials
CHANNEL_SECRET = os.getenv("CHANNEL_SECRET")
CHANNEL_ACCESS_TOKEN = os.getenv("CHANNEL_ACCESS_TOKEN")

# Initialize LINE API
line_bot_api = LineBotApi(CHANNEL_ACCESS_TOKEN)
handler = WebhookHandler(CHANNEL_SECRET)

# Chat Session Configuration
TRIGGER_MESSAGE = "/LuminaChat"
SESSION_TIMEOUT_MINUTES = 30

# Theme color for Flex Messages
THEME_COLOR = "#fc89ac"

# In-memory session store
chat_sessions = {}  # {line_user_id: {"active": bool, "last_activity": datetime}}


# --- Flex Message Builder ---

def build_analysis_flex_message(skin_type: str, confidence: float, products: list, result_id: int):
    """
    Build a beautiful Flex Message for skin analysis results (Pink Theme).
    Matches the approved frontend design.
    """
    # Skin type translation
    skin_type_lower = skin_type.lower()
    skin_type_th = "ผิวธรรมดา"
    if "dry" in skin_type_lower:
        skin_type_th = "ผิวแห้ง"
    elif "oily" in skin_type_lower:
        skin_type_th = "ผิวมัน"
    elif "combination" in skin_type_lower:
        skin_type_th = "ผิวผสม"

    # Flex Message Content (Pink Design)
    flex_contents = {
        "type": "bubble",
        "size": "kilo",
        "body": {
            "type": "box",
            "layout": "vertical",
            "paddingAll": "0px",
            "contents": [
                # 1. Pink Header Bar
                {
                    "type": "box",
                    "layout": "vertical",
                    "backgroundColor": "#F48FB1",
                    "paddingTop": "15px",
                    "paddingBottom": "15px",
                    "contents": [
                        {
                            "type": "text",
                            "text": "ผลการวิเคราะห์ผิว",
                            "color": "#FFFFFF",
                            "weight": "bold",
                            "size": "lg",
                            "align": "center"
                        }
                    ]
                },
                # 2. White/Pink Content Area
                {
                    "type": "box",
                    "layout": "vertical",
                    "backgroundColor": "#FFF0F5",
                    "paddingAll": "20px",
                    "contents": [
                        # Skin Type Title
                        {
                            "type": "text",
                            "text": skin_type_th,
                            "weight": "bold",
                            "size": "3xl",
                            "color": "#E91E63", # Pink
                            "align": "center",
                            "margin": "md"
                        },
                        # Confidence
                        {
                            "type": "text",
                            "text": f"ความมั่นใจ AI: {confidence:.2f}%",
                            "size": "sm",
                            "color": "#aaaaaa",
                            "align": "center",
                            "margin": "sm"
                        },
                        # Button (Postback) - Backend can send this safely!
                        {
                            "type": "button",
                            "style": "primary",
                            "color": "#F48FB1",
                            "height": "sm",
                            "action": {
                                "type": "postback",
                                "label": "ดูรายละเอียดเพิ่มเติม",
                                "data": f"action=more_info&skin_type={skin_type}&result_id={result_id}",
                                "displayText": "ดูรายละเอียดเพิ่มเติม"
                            },
                            "margin": "lg"
                        }
                    ]
                }
            ]
        }
    }
    
    return FlexSendMessage(alt_text=f"ผลวิเคราะห์: {skin_type_th}", contents=flex_contents)


def send_flex_to_user(line_user_id: str, skin_type: str, confidence: float, result_id: int):
    """
    Send Flex Message to user via push message.
    """
    db = SessionLocal()
    try:
        products = recommender.get_recommendations(skin_type, db)
        flex_message = build_analysis_flex_message(skin_type, confidence, products, result_id)
        line_bot_api.push_message(line_user_id, flex_message)
        return True
    except Exception as e:
        print(f"Error sending flex message: {e}")
        return False
    finally:
        db.close()


# --- LINE Message Handlers ---

@handler.add(MessageEvent, message=ImageMessage)
def handle_image_message(event):
    """
    Handle Image messages: Notify user that image analysis is not available in chat.
    """
    line_bot_api.reply_message(
        event.reply_token,
        TextSendMessage(
            text="ขออภัยค่ะ การส่งรูปในแชทไม่สามารถใช้วิเคราะห์ได้\n\n📱 กรุณากดปุ่ม 'วิเคราะห์ผิว' ที่เมนูด้านล่างเพื่อเริ่มการวิเคราะห์ค่ะ"
        )
    )


@handler.add(MessageEvent, message=TextMessage)
def handle_text_message(event):
    """
    Handle Text messages: Check session activation and use Gemini AI to reply
    """
    user_message = event.message.text
    line_user_id = event.source.user_id
    
    # Check for trigger message from Rich Menu
    if user_message == TRIGGER_MESSAGE:
        chat_sessions[line_user_id] = {
            "active": True,
            "last_activity": datetime.now()
        }
        line_bot_api.reply_message(
            event.reply_token,
            TextSendMessage(
                text="สวัสดีค่ะ ฉัน Lumina ผู้เชี่ยวชาญด้านผิวพรรณ 💆‍♀️\n\nยินดีให้คำปรึกษาเรื่องผิวค่ะ สอบถามได้เลยนะคะ"
            )
        )
        return
    
    # Check if session is active and not expired
    session = chat_sessions.get(line_user_id)
    if session:
        last_activity = session.get("last_activity")
        if last_activity and (datetime.now() - last_activity).total_seconds() > SESSION_TIMEOUT_MINUTES * 60:
            session["active"] = False
    
    if not session or not session.get("active"):
        line_bot_api.reply_message(
            event.reply_token,
            TextSendMessage(
                text="กรุณากดปุ่ม 'Chat with AI' ที่เมนูด้านล่างก่อนเริ่มสนทนาค่ะ 💬"
            )
        )
        return
    
    # Update last activity time
    session["last_activity"] = datetime.now()
    
    # Get response from AI
    ai_reply = get_chat_response(user_message)
    
    line_bot_api.reply_message(
        event.reply_token,
        TextSendMessage(text=ai_reply)
    )


@handler.add(PostbackEvent)
def handle_postback(event):
    """
    Handle Postback events from Flex Message buttons.
    """
    data = event.postback.data
    params = dict(item.split("=") for item in data.split("&") if "=" in item)
    
    action = params.get("action")
    
    if action == "more_info":
        skin_type = params.get("skin_type", "normal")
        
        # Translate skin type to Thai
        skin_type_th = {
            "dry": "แห้ง",
            "oily": "มัน", 
            "normal": "ธรรมดา"
        }.get(skin_type.lower(), skin_type)
        
        # Get detailed recommendations from AI
        prompt = f"""ผู้ใช้มีผิวประเภท {skin_type_th} กรุณาให้คำแนะนำเพิ่มเติมดังนี้:
1. วิธีดูแลผิว{skin_type_th}อย่างถูกวิธี
2. ผลิตภัณฑ์ที่ควรใช้และควรหลีกเลี่ยง
3. เคล็ดลับพิเศษสำหรับผิว{skin_type_th}

ตอบเป็นภาษาไทย กระชับ อ่านง่าย"""
        
        ai_reply = get_chat_response(prompt)
        
        # Send reply with AI recommendations
        line_bot_api.reply_message(
            event.reply_token,
            TextSendMessage(text=f"💡 คำแนะนำเพิ่มเติมสำหรับผิว{skin_type_th}\n\n{ai_reply}")
        )
