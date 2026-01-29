import React from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw, User, ArrowRight } from "lucide-react";
import { useLiff } from "@context/LiffContext";
import { useSkinAnalysis } from "@features/skin-analysis/context/SkinAnalysisContext";
import { getSkinTypeColor } from "@utils/skinTypeColors";
import ProductCarousel from "@/components/ProductCarousel";

const ResultPage = () => {
  const navigate = useNavigate();
  const { lineProfile, sendMessageToChat, closeWindow } = useLiff();
  const { previewUrl, analysisResult, reset } = useSkinAnalysis();

  const handleStart = () => {
    reset();
    navigate("/camera");
  };

  const handleSendToChat = async () => {
    try {
      const { skin_type, recommendations } = analysisResult;
      await sendMessageToChat(
        `ผลการวิเคราะห์สภาพผิวของฉัน: ${skin_type}\n\nแนะนำ: ${recommendations.map((p) => p.name).join(", ")}`,
      );
      alert("ส่งผลลัพธ์ไปที่แชทเรียบร้อยแล้ว!");
      closeWindow();
    } catch (err) {
      console.error("Error sending message", err);
      alert(
        "ไม่สามารถส่งข้อความได้ (กรุณาตรวจสอบสิทธิ์ Chat Message Write หรือเปิดใน LINE App)",
      );
    }
  };

  if (!analysisResult) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">No analysis result available.</p>
      </div>
    );
  }

  const { skin_type, confidence, recommendations } = analysisResult;
  const skinColor = getSkinTypeColor(skin_type);

  return (
    <div className="w-full min-h-screen bg-gray-50 pb-10 animate-fade-in">
      {/* Hero Image Section */}
      <div className="relative w-full h-[400px]">
        {previewUrl ? (
          <img
            src={previewUrl}
            className="w-full h-full object-cover"
            alt="User selfie"
          />
        ) : (
          <div className="w-full h-full bg-gray-300 flex items-center justify-center">
            <User size={64} className="text-gray-400" />
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />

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
              <p className="text-xs opacity-80 uppercase tracking-wider">
                Lumina
              </p>
              <p className="font-bold text-sm shadow-black drop-shadow-md">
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

        {/* Result Card Floating over Image */}
        <div className="absolute -bottom-24 left-4 right-4 z-10">
          <div className="bg-white/95 backdrop-blur-xl text-center relative overflow-hidden shadow-2xl rounded-[32px] p-0">
            {/* Color bar based on skin type */}
            <div
              className="absolute top-0 left-0 w-full h-2"
              style={{
                background: `linear-gradient(to right, ${skinColor.primary}, ${skinColor.light})`,
              }}
            />

            <div className="pt-8 pb-6 px-6">
              <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-4">
                YOUR SKIN ANALYSIS
              </p>

              <div className="flex items-center justify-center gap-6 mb-6">
                {/* Large Skin Type Text */}
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-3xl">{skinColor.emoji}</span>
                    <h2 className="text-4xl font-black text-gray-800 tracking-tight">
                      {skin_type}
                    </h2>
                  </div>
                  <p className="text-sm text-gray-500 mt-1 font-medium">
                    Excellent Condition
                  </p>
                </div>
              </div>

              {/* Circular Score */}
              <div className="flex items-center justify-center gap-4 bg-gray-50 rounded-2xl p-4">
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
                      stroke={skinColor.primary}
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
                    AI Confidence
                  </h4>
                  <p className="text-xs text-gray-500 leading-tight mt-0.5">
                    Accuracy of analysis based on provided image
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Below Hero */}
      <div className="max-w-full mx-auto min-h-screen flex flex-col relative bg-transparent sm:max-w-md mt-28 px-6">
        <div className="grid grid-cols-3 gap-3 mb-8">
          <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 text-center flex flex-col items-center justify-center aspect-square">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-500 flex items-center justify-center mb-2">
              💧
            </div>
            <p className="text-[10px] text-gray-400 font-bold uppercase">
              Hydration
            </p>
            <p className="font-bold text-gray-800 text-sm">Good</p>
          </div>
          <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 text-center flex flex-col items-center justify-center aspect-square">
            <div className="w-8 h-8 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center mb-2">
              ✨
            </div>
            <p className="text-[10px] text-gray-400 font-bold uppercase">
              Pores
            </p>
            <p className="font-bold text-gray-800 text-sm">Visible</p>
          </div>
          <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 text-center flex flex-col items-center justify-center aspect-square">
            <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-500 flex items-center justify-center mb-2">
              🌿
            </div>
            <p className="text-[10px] text-gray-400 font-bold uppercase">
              Texture
            </p>
            <p className="font-bold text-gray-800 text-sm">Smooth</p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4 px-1">
          <h3 className="font-bold text-lg text-gray-800">Tailored Routine</h3>
          <button className="text-primary-color text-sm font-semibold">
            See all
          </button>
        </div>

        {/* Recommendations */}
        <ProductCarousel products={recommendations} />

        {/* Action Buttons */}
        <div className="mt-8 gap-3 flex flex-col pb-8">
          <button
            onClick={handleSendToChat}
            className="bg-linear-to-r from-primary-color to-secondary-color text-white px-7 py-3.5 rounded-full font-semibold text-lg shadow-lg hover:scale-105 active:scale-95 transition-transform w-full flex items-center justify-center gap-2 group"
          >
            <span>Save My Routine</span>
            <ArrowRight
              size={20}
              className="group-hover:translate-x-1 transition-transform"
            />
          </button>
          <p className="text-xs text-center text-gray-400 mt-2">
            *Results are AI-generated and for reference only.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResultPage;
