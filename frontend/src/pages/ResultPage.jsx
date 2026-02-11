import React from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw, User, ArrowRight } from "lucide-react";
import { useLiff } from "@context/LiffContext";
import { useSkinAnalysis } from "@features/skin-analysis/context/SkinAnalysisContext";
import { getSkinTypeColor } from "@utils/skinTypeColors";
// import { createResultFlexMessage } from "@utils/flex_templates"; 
import ProductCarousel from "@/components/ProductCarousel";
import Swal from 'sweetalert2';
import axios from "axios";
import { useLanguage } from "@context/LanguageContext";

const ResultPage = () => {
  const navigate = useNavigate();
  const { closeWindow, liff, lineProfile } = useLiff();
  const { previewUrl, analysisResult, reset } = useSkinAnalysis();
  const { t } = useLanguage();
  
  const handleStart = () => {
    reset();
    navigate("/camera");
  };

  const handleSendToChat = async () => {
    try {
      if (!liff.isInClient()) {
         Swal.fire({
            icon: 'info',
            title: 'Lumina',
            text: 'ฟีเจอร์นี้ใช้งานได้เฉพาะใน LINE Application เท่านั้น',
            confirmButtonColor: '#FF8FAB'
         });
         return;
      }
      
      // Show loading
      Swal.fire({
        title: 'Sending...',
        text: 'กำลังส่งผลลัพธ์ไปที่แชท...',
        allowOutsideClick: false,
        didOpen: () => {
            Swal.showLoading();
        }
      });

      // Backend Push Strategy: Bypass LIFF limitations by asking Backend to send the Flex Message
      const formData = new FormData();
      formData.append("line_user_id", lineProfile?.userId); // Use lineProfile from context
      formData.append("skin_type", skin_type);
      formData.append("confidence", confidence);
      formData.append("result_id", 0); // Default ID if not saved yet
      
      // Use environment variable for API URL or default to relative path
      const apiUrl = import.meta.env.VITE_API_URL || "";
      await axios.post(`${apiUrl}/api/send-flex-result`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      
      // Success Alert
      await Swal.fire({
        icon: 'success',
        title: 'ส่งผลวิเคราะห์เรียบร้อย',
        text: 'ผลการวิเคราะห์ถูกส่งไปยังแชทไลน์ของคุณแล้วค่ะ',
        confirmButtonColor: '#FF8FAB',
        timer: 2000
      });
      
      closeWindow();
    } catch (err) {
      console.error("Error sending message", err);
      Swal.fire({
        icon: 'error',
        title: 'Send Failed',
        text: `Error: ${err.message || 'Unknown error'} (${err.code || 'No code'})`,
        footer: 'โปรดลองปิด-เปิด LIFF ใหม่ หรือเช็คสิทธิ์ chat_message.write',
        confirmButtonColor: '#FF8FAB'
      });
    }
  };

  if (!analysisResult) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pink-50">
        <p className="text-gray-500 font-kanit">No analysis result available.</p>
      </div>
    );
  }

  const { skin_type, confidence, recommendations } = analysisResult;
  const skinColor = getSkinTypeColor(skin_type);

  // Override skin color primary for pink theme consistency if needed, 
  // or just use the pink theme for UI elements and let skin color be the accent.
  // For "Plain Pink Theme", let's use Pink for main buttons/bg.

  return (
    <div className="w-full min-h-screen bg-[#FFE6EA] pb-10 animate-fade-in font-kanit">
      {/* Hero Image Section (Original Style) */}
      <div className="relative w-full h-[60vh] min-h-[450px]">
        {previewUrl ? (
          <img
            src={previewUrl}
            className="w-full h-full object-cover object-top shadow-md"
            alt="User selfie"
          />
        ) : (
          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
            <User size={64} className="text-gray-400" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#FFE6EA] via-transparent to-black/20" />

        {/* User Info Overlay */}
        <div className="absolute top-6 left-6 right-6 flex justify-between items-center text-white z-10">
          <div className="flex items-center gap-3">
            {lineProfile && lineProfile.pictureUrl ? (
              <img
                src={lineProfile.pictureUrl}
                className="w-10 h-10 rounded-full border-2 border-white/50"
                alt="Profile"
              />
            ) : (
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md">
                <User size={20} className="text-white" />
              </div>
            )}
            <div>
              <p className="text-xs opacity-90 uppercase tracking-wider font-light">
                Lumina
              </p>
              <p className="font-bold text-sm drop-shadow-md">
                {lineProfile ? lineProfile.displayName : "Guest"}
              </p>
            </div>
          </div>
          <button
            onClick={handleStart}
            className="bg-white/20 p-2.5 rounded-full backdrop-blur-md hover:bg-white/30 transition shadow-lg"
            aria-label="Restart"
          >
            <RefreshCw size={20} className="text-white" />
          </button>
        </div>
      </div>

      {/* Result Card Floating over Image */}
      <div className="relative z-20 px-4 -mt-24">
        <div className="bg-white/90 backdrop-blur-xl text-center relative overflow-hidden shadow-xl rounded-[32px] p-0 border border-white/40">
          {/* Color bar */}
          <div
            className="absolute top-0 left-0 w-full h-1.5"
            style={{
              background: `linear-gradient(to right, ${skinColor.primary}, ${skinColor.light})`,
            }}
          />

          <div className="pt-8 pb-6 px-6">
            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-4">
              YOUR SKIN ANALYSIS
            </p>

            <div className="flex items-center justify-center gap-6 mb-6">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-3xl">{skinColor.emoji}</span>
                  <h2 className="text-4xl font-extrabold text-gray-800 tracking-tight">
                    {skin_type}
                  </h2>
                </div>
                <p className="text-sm text-gray-500 mt-1 font-medium">
                  {t('excellent')}
                </p>
              </div>
            </div>

            {/* Circular Score */}
            <div className="flex items-center justify-center gap-4 bg-pink-50/50 rounded-2xl p-4 border border-pink-100">
              <div className="relative w-16 h-16">
                <svg className="transform -rotate-90 w-16 h-16">
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="#e5e7eb"
                    strokeWidth="6"
                    fill="none"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke={skinColor.primary} // Keep skin color for score accuracy context
                    strokeWidth="6"
                    fill="none"
                    strokeDasharray={`${(confidence || 0) * 1.76} 176`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span
                    className="text-xs font-black"
                    style={{ color: skinColor.primary }}
                  >
                    {Math.round(confidence || 0)}%
                  </span>
                </div>
              </div>
              <div className="text-left">
                <h4 className="font-bold text-gray-800 text-sm">
                  {t('confidence')}
                </h4>
                <p className="text-xs text-gray-500 leading-tight mt-0.5" style={{ fontSize: '0.65rem' }}>
                  Accuracy of analysis based on provided image
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Below Hero */}
      <div className="max-w-full mx-auto flex flex-col relative bg-transparent sm:max-w-md mt-6 px-6">
        {/* 3 Grid Items */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          <div className="bg-white p-3 rounded-2xl shadow-sm border border-pink-100 text-center flex flex-col items-center justify-center aspect-square">
            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-2">
              💧
            </div>
            <p className="text-[10px] text-gray-400 font-bold uppercase">
              {t('hydration')}
            </p>
            <p className="font-bold text-gray-800 text-sm">{t('good')}</p>
          </div>
          <div className="bg-white p-3 rounded-2xl shadow-sm border border-pink-100 text-center flex flex-col items-center justify-center aspect-square">
            <div className="w-8 h-8 rounded-full bg-yellow-50 text-yellow-600 flex items-center justify-center mb-2">
              ✨
            </div>
            <p className="text-[10px] text-gray-400 font-bold uppercase">
              {t('pores')}
            </p>
            <p className="font-bold text-gray-800 text-sm">{t('visible')}</p>
          </div>
          <div className="bg-white p-3 rounded-2xl shadow-sm border border-pink-100 text-center flex flex-col items-center justify-center aspect-square">
            <div className="w-8 h-8 rounded-full bg-green-50 text-green-500 flex items-center justify-center mb-2">
              🌿
            </div>
            <p className="text-[10px] text-gray-400 font-bold uppercase">
              {t('texture')}
            </p>
            <p className="font-bold text-gray-800 text-sm">{t('smooth')}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4 px-1">
          <h3 className="font-bold text-lg text-gray-800">{t('routine')}</h3>
          <button className="text-[#FF8FAB] text-sm font-semibold hover:text-[#FB6F92] transition">
            {t('view_details')}
          </button>
        </div>

        {/* Recommendations */}
        <ProductCarousel products={recommendations} />

        {/* Action Buttons */}
        <div className="mt-8 gap-3 flex flex-col pb-8">
          <button
            onClick={handleSendToChat}
            className="bg-linear-to-r from-[#FF8FAB] to-[#FB6F92] text-white px-7 py-3.5 rounded-full font-semibold text-lg shadow-lg hover:scale-105 active:scale-95 transition-transform w-full flex items-center justify-center gap-2 group border border-white/20"
          >
            <span>{t('share')}</span>
            <ArrowRight
              size={20}
              className="group-hover:translate-x-1 transition-transform"
            />
          </button>
          <p className="text-xs text-center text-gray-400 mt-2 font-light">
            *Results are AI-generated and for reference only.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResultPage;
