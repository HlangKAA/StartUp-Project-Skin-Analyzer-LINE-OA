import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, CheckCircle2, X } from "lucide-react";
import { useLanguage } from "@context/LanguageContext";

const WelcomePage = () => {
  const navigate = useNavigate();
  const { t, language, toggleLanguage } = useLanguage();
  const [showGuidelines, setShowGuidelines] = useState(false);

  const handleStartClick = () => {
    setShowGuidelines(true);
  };

  const handleConfirmStart = () => {
    setShowGuidelines(false);
    navigate("/camera");
  };

  return (
    <div className="max-w-full mx-auto min-h-screen flex flex-col relative bg-transparent sm:max-w-md justify-center items-center text-center animate-fade-in px-6">
      {/* Language Toggle */}
      <button 
        onClick={toggleLanguage}
        className="absolute top-4 right-4 bg-white/50 backdrop-blur-md px-3 py-1 rounded-full text-sm font-semibold text-primary-color shadow-sm border border-white/60 z-50 hover:bg-white/80 transition"
      >
        {language === 'th' ? '🇹🇭 TH' : '🇬🇧 EN'}
      </button>

      <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mb-8 shadow-lg relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-tr from-purple-100 to-pink-100 opacity-50"></div>
        <span className="text-5xl animate-pulse">✨</span>
      </div>
      <h1 className="text-4xl font-bold mb-3 bg-clip-text text-transparent bg-linear-to-r from-primary-color to-secondary-color">
        Lumina
      </h1>
      <p className="text-gray-500 mb-10 max-w-xs leading-relaxed">
        {t('welcome_sub')}
      </p>
      <button
        onClick={handleStartClick}
        className="bg-linear-to-r from-primary-color to-secondary-color text-white px-7 py-3.5 rounded-full font-semibold text-lg shadow-lg hover:scale-105 active:scale-95 transition-transform w-full max-w-xs flex items-center justify-center gap-2"
      >
        <Camera size={20} />
        {t('start_btn')}
      </button>

      {/* Guidelines Modal */}
      {showGuidelines && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-[2rem] w-full max-w-xs p-6 shadow-2xl relative overflow-hidden animate-scale-in">
             {/* Decorative Background */}
             <div className="absolute top-0 left-0 w-full h-24 bg-[#FFE6EA]"></div>
             
             <button 
                onClick={() => setShowGuidelines(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 z-10 p-1 bg-white/50 rounded-full"
             >
                <X size={20} />
             </button>

             <div className="relative z-10 flex flex-col items-center">
                <div className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center mb-4 text-[#FB6F92]">
                   <Camera size={32} />
                </div>
                
                <h3 className="text-xl font-bold text-gray-800 mb-6 font-kanit">{t('guidelines_title')}</h3>
                
                <div className="space-y-4 w-full text-left font-kanit mb-8">
                   <div className="flex items-center gap-3 bg-[#FFE6EA]/50 p-3 rounded-xl border border-[#FFE6EA]">
                      <div className="text-green-500 shrink-0"><CheckCircle2 size={20} /></div>
                      <span className="text-sm text-gray-700">{t('tip_lighting')}</span>
                   </div>
                   <div className="flex items-center gap-3 bg-[#FFE6EA]/50 p-3 rounded-xl border border-[#FFE6EA]">
                      <div className="text-green-500 shrink-0"><CheckCircle2 size={20} /></div>
                      <span className="text-sm text-gray-700">{t('tip_angle')}</span>
                   </div>
                   <div className="flex items-center gap-3 bg-[#FFE6EA]/50 p-3 rounded-xl border border-[#FFE6EA]">
                      <div className="text-green-500 shrink-0"><CheckCircle2 size={20} /></div>
                      <span className="text-sm text-gray-700">{t('tip_clarity')}</span>
                   </div>
                   <div className="flex items-center gap-3 bg-[#FFE6EA]/50 p-3 rounded-xl border border-[#FFE6EA]">
                      <div className="text-green-500 shrink-0"><CheckCircle2 size={20} /></div>
                      <span className="text-sm text-gray-700">{t('tip_makeup')}</span>
                   </div>
                </div>

                <button
                  onClick={handleConfirmStart}
                  className="w-full bg-[#FB6F92] text-white py-3 rounded-xl font-bold font-kanit shadow-lg hover:bg-[#ff5c82] transition active:scale-95"
                >
                  {t('i_understand')}
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WelcomePage;
