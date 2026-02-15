import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  CheckCircle2,
  X,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@context/LanguageContext";
import { useLiff } from "@context/LiffContext";
const luminaLogo = "https://media.discordapp.net/attachments/855410559401852939/1472460195279011893/Lumina.png?ex=6992a6eb&is=6991556b&hm=1e52103bfd15f5426175a34eb5c424d82509786cd213047d833cd9f90497c1d6&=&format=webp&quality=lossless&width=989&height=989";

const WelcomePage = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { profile } = useLiff();
  const [showGuidelines, setShowGuidelines] = useState(false);

  const handleStartClick = () => {
    setShowGuidelines(true);
  };

  const handleConfirmStart = () => {
    setShowGuidelines(false);
    navigate("/camera");
  };



  return (
    <div className="animate-fade-in">
      {/* Language Toggle - Removed per request */}
      {/* 
      <button
        onClick={toggleLanguage}
        className="fixed top-4 right-4 bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-full text-sm font-semibold text-pink-500 shadow-sm border border-pink-100 z-50 hover:bg-white transition"
      >
        {language === "th" ? "🇹🇭 TH" : "🇬🇧 EN"}
      </button> 
      */}

      {/* Hero Section */}
      <div className="pt-8 pb-6 text-center flex flex-col items-center">
        {/* Logo */}
        <div className="w-24 h-24 bg-gradient-to-br from-pink-400 to-pink-500 rounded-3xl flex items-center justify-center mb-6 mx-auto shadow-lg relative overflow-hidden p-4">
          <div className="absolute inset-0 bg-white/20 backdrop-blur-sm"></div>
             <img
              src={luminaLogo}
              alt="Lumina Logo"
              className="w-full h-full object-contain drop-shadow-md relative z-10"
            />
        </div>

        <h1 className="text-3xl font-bold mb-2 text-gray-800">Lumina Check</h1>
        <p className="text-gray-500 text-sm mb-2">
          {profile?.displayName && `สวัสดี ${profile.displayName} 👋`}
        </p>
        <p className="text-gray-400 text-sm max-w-xs mx-auto leading-relaxed">
          {t("welcome_sub") || "วิเคราะห์สภาพผิวหน้าของคุณด้วย AI"}
        </p>
      </div>

      {/* Main CTA */}
      <div className="mb-6">
        <button
          onClick={handleStartClick}
          className="w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white py-4 rounded-2xl font-semibold text-lg shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-transform flex items-center justify-center gap-3"
        >
          <Camera size={24} />
          <span>เริ่มวิเคราะห์ผิวหน้า</span>
        </button>
      </div>



      {/* Info Card */}
      <div className="mb-6">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 border border-pink-100 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span className="text-xl">✨</span>
            วิธีใช้งาน
          </h3>
          <div className="space-y-2.5">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center text-pink-500 font-bold text-xs">
                1
              </div>
              <span>กดปุ่มวิเคราะห์ผิวหน้า</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center text-pink-500 font-bold text-xs">
                2
              </div>
              <span>ถ่ายรูปใบหน้าตามกรอบ</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center text-pink-500 font-bold text-xs">
                3
              </div>
              <span>รับผลวิเคราะห์และคำแนะนำ</span>
            </div>
          </div>
        </div>
      </div>

      {/* Guidelines Modal */}
      {showGuidelines && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-[2rem] w-full max-w-xs p-6 shadow-2xl relative overflow-hidden">
            {/* Decorative Background */}
            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-br from-pink-100 to-pink-200"></div>

            <button
              onClick={() => setShowGuidelines(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 z-10 p-1 bg-white/50 rounded-full backdrop-blur-sm"
            >
              <X size={20} />
            </button>

            <div className="relative z-10 flex flex-col items-center">
              <div className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center mb-4 text-pink-500">
                <Camera size={32} />
              </div>

              <h3 className="text-xl font-bold text-gray-800 mb-6">
                {t("guidelines_title") || "เคล็ดลับในการถ่ายรูป"}
              </h3>

              <div className="space-y-4 w-full text-left mb-8">
                <div className="flex items-center gap-3 bg-pink-50 p-3 rounded-xl border border-pink-100">
                  <div className="text-green-500 shrink-0">
                    <CheckCircle2 size={20} />
                  </div>
                  <span className="text-sm text-gray-700">
                    {t("tip_lighting") || "ถ่ายในที่มีแสงสว่างเพียงพอ"}
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-pink-50 p-3 rounded-xl border border-pink-100">
                  <div className="text-green-500 shrink-0">
                    <CheckCircle2 size={20} />
                  </div>
                  <span className="text-sm text-gray-700">
                    {t("tip_angle") || "ถ่ายตรงหน้าตรง ไม่เอียง"}
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-pink-50 p-3 rounded-xl border border-pink-100">
                  <div className="text-green-500 shrink-0">
                    <CheckCircle2 size={20} />
                  </div>
                  <span className="text-sm text-gray-700">
                    {t("tip_clarity") || "ไม่ใส่แว่นตา/หมวก"}
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-pink-50 p-3 rounded-xl border border-pink-100">
                  <div className="text-green-500 shrink-0">
                    <CheckCircle2 size={20} />
                  </div>
                  <span className="text-sm text-gray-700">
                    {t("tip_makeup") || "ไม่แต่งหน้าเข้มจนเกินไป"}
                  </span>
                </div>
              </div>

              <button
                onClick={handleConfirmStart}
                className="w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white py-3 rounded-xl font-bold shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-transform"
              >
                {t("i_understand") || "เข้าใจแล้ว"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WelcomePage;
