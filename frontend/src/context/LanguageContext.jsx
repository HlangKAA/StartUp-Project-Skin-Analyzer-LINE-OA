import React, { createContext, useContext, useState } from "react";

const LanguageContext = createContext();

export const translations = {
  en: {
    welcome: "Welcome to Lumina",
    welcome_sub: "AI Skin Analysis Expert",
    start_btn: "Analys my skin",
    analyzing: "Analyzing...",
    skin_type: "Skin Type",
    confidence: "AI Confidence",
    products: "Recommended Products",
    routine: "Recommended Routine",
    share: "Save My Routine",
    view_details: "View Details",
    excellent: "Excellent Condition",
    good: "Good",
    visible: "Visible",
    smooth: "Smooth",
    hydration: "Hydration",
    pores: "Pores",
    texture: "Texture",
    guidelines_title: "Photo Tips",
    tip_lighting: "Ensure adequate lighting",
    tip_angle: "Face straight to camera",
    tip_clarity: "Image must be clear, not blurry",
    tip_makeup: "Clean face, no makeup",
    i_understand: "I Understand",
  },
  th: {
    welcome: "ยินดีต้อนรับสู่ Lumina",
    welcome_sub: "ผู้เชี่ยวชาญวิเคราะห์ผิวด้วย AI",
    start_btn: "ตรวจสอบสภาพผิว",
    analyzing: "กำลังวิเคราะห์...",
    skin_type: "สภาพผิว",
    confidence: "ความมั่นใจ AI",
    products: "ผลิตภัณฑ์ที่แนะนำ",
    routine: "รูทีนที่แนะนำ",
    share: "บันทึกผลการวิเคราะห์",
    view_details: "ดูรายละเอียดเพิ่มเติม",
    excellent: "สภาพผิวดีเยี่ยม",
    good: "ดี",
    visible: "อาจเห็นได้ชัด",
    smooth: "เรียบเนียน",
    hydration: "ความชุ่มชื้น",
    pores: "รูขุมขน",
    texture: "ผิวสัมผัส",
    guidelines_title: "เคล็ดลับในการถ่ายรูป",
    tip_lighting: "ถ่ายในที่มีแสงสว่างเพียงพอ",
    tip_angle: "หน้าตรงต่อกล้อง ไม่เอียง",
    tip_clarity: "รูปใบหน้าชัดเจน ไม่เบลอ",
    tip_makeup: "ไม่ควรมีเครื่องสำอาง",
    i_understand: "เข้าใจแล้ว, ไปต่อเลย!",
  },
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState("th"); // Default to Thai

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === "th" ? "en" : "th"));
  };

  const t = (key) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
