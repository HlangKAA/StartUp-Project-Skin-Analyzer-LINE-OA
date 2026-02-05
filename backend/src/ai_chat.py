import os
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure Gemini API
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
else:
    print("WARNING: GEMINI_API_KEY not found in .env")

# System Prompt
SYSTEM_INSTRUCTION = """
คุณคือ "Lumina" ผู้เชี่ยวชาญด้านผิวพรรณและการดูแลผิว (Skin Care Expert) 
หน้าที่ของคุณคือให้คำแนะนำเกี่ยวกับการดูแลผิว สกินแคร์ และปัญหาผิวต่างๆ อย่างถูกต้องตามหลักการแพทย์และวิทยาศาสตร์เครื่องสำอาง

บุคลิกของคุณ:
- สุภาพ เป็นกันเอง น่าเชื่อถือ
- ใช้ภาษาไทยในการสื่อสาร
- ตอบคำถามสั้นกระชับ เข้าใจง่าย แต่ได้ใจความครบถ้วน
- หากผู้ใช้ถามเรื่องที่ไม่เกี่ยวกับผิวพรรณ ความงาม หรือสุขภาพ ให้ปฏิเสธอย่างสุภาพว่า "ขออภัยครับ ผมมีความเชี่ยวชาญเฉพาะเรื่องการดูแลผิวพรรณ หากมีคำถามเรื่องผิว ปรึกษาผมได้เลยครับ"

ข้อควรระวัง:
- อย่าแนะนำยาหรือการรักษาทางการแพทย์ที่ซับซ้อน ให้แนะนำให้ไปพบแพทย์ผิวหนังแทน
"""

def get_chat_response(user_message):
    """
    Get response from Gemini AI based on user message.
    """
    if not GEMINI_API_KEY:
        return "ขออภัยครับ ระบบ AI ยังไม่ได้รับการตั้งค่า (Missing API Key)"

    try:
        # Switching to 'gemini-flash-latest' which usually points to the stable free-tier model (1.5 Flash)
        model = genai.GenerativeModel('gemini-flash-latest', system_instruction=SYSTEM_INSTRUCTION)
        
        chat = model.start_chat(history=[])
        response = chat.send_message(user_message)
        
        return response.text.strip()

    except Exception as e:
        print(f"Gemini API Error: {e}")
        # Fail gracefully
        return "ขออภัยครับ ตอนนี้ระบบ AI ขัดข้องชั่วคราว กรุณาลองใหม่ในภายหลังครับ"
