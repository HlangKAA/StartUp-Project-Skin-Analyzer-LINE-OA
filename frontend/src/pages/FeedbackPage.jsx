import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Star, Send } from "lucide-react";
import Swal from "sweetalert2";
import { useLiff } from "@context/LiffContext";
import { submitFeedback } from "@services/api";

// Star Rating component
function StarRating({ value, onChange, label }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-gray-700 font-medium flex-1">{label}</span>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            className="transition-all duration-200 hover:scale-125 active:scale-95"
          >
            <Star
              size={26}
              className={`transition-colors duration-200 ${
                star <= (hover || value)
                  ? "fill-amber-400 text-amber-400"
                  : "fill-none text-gray-300"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function FeedbackPage() {
  const navigate = useNavigate();
  const { lineProfile, closeWindow, isInClient } = useLiff();

  const handleClose = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else if (isInClient) {
      closeWindow();
    } else {
      navigate("/welcome");
    }
  };
  const [ratings, setRatings] = useState({
    accuracy: 0,
    usability: 0,
    speed: 0,
  });
  const [texts, setTexts] = useState({
    liked: "",
    problems: "",
    features: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleRating = (key, value) => {
    setRatings((prev) => ({ ...prev, [key]: value }));
  };

  const handleText = (key, value) => {
    setTexts((prev) => ({ ...prev, [key]: value }));
  };

  const canSubmit =
    ratings.accuracy > 0 && ratings.usability > 0 && ratings.speed > 0;

  const handleSubmit = async () => {
    if (!canSubmit || submitting) return;
    setSubmitting(true);

    try {
      await submitFeedback(lineProfile?.userId || "anonymous", {
        accuracy_rating: ratings.accuracy,
        usability_rating: ratings.usability,
        speed_rating: ratings.speed,
        liked_most: texts.liked || null,
        problems: texts.problems || null,
        feature_request: texts.features || null,
      });

      await Swal.fire({
        icon: "success",
        title: "ขอบคุณสำหรับข้อเสนอแนะ",
        text: "ความคิดเห็นของคุณถูกส่งเรียบร้อยแล้ว",
        confirmButtonColor: "#fb6f92",
        confirmButtonText: "ตกลง",
        timer: 3000,
        timerProgressBar: true,
      });
      handleClose();
    } catch {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด",
        text: "ไม่สามารถส่งข้อเสนอแนะได้ กรุณาลองใหม่อีกครั้ง",
        confirmButtonColor: "#fb6f92",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 via-rose-50 to-white flex flex-col items-center">
      <div className="w-full max-w-md mx-auto flex flex-col min-h-screen">
        {/* Custom Header */}
        <header className="flex items-center justify-between px-4 pt-4 pb-2">
          <button
            onClick={handleClose}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/80 shadow-sm hover:bg-pink-50 transition-colors"
          >
            <X size={20} className="text-gray-600" />
          </button>
          <span className="font-semibold text-gray-800 text-lg tracking-wide">
            LUMINA
          </span>
          <div className="w-10" />
        </header>

        {/* Content */}
        <div className="flex-1 px-4 pb-8 overflow-y-auto">
          {/* Avatar + Title */}
          <div className="flex flex-col items-center mt-4 mb-6 animate-fade-in">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-200 to-rose-300 p-1 shadow-lg">
              <img
                src={lineProfile?.pictureUrl || "/images/logo/Lumina.png"}
                alt="avatar"
                className="w-full h-full rounded-full object-cover bg-pink-100"
                onError={(e) => {
                  e.target.src = "/images/logo/Lumina.png";
                }}
              />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mt-4">
              แบ่งปันประสบการณ์ของคุณ
            </h2>
            <p className="text-sm text-gray-500 text-center mt-1 max-w-xs">
              ความคิดเห็นของคุณ
              <br />
              ช่วยให้เราพัฒนาการดูแลผิวให้แม่นยำยิ่งขึ้น
            </p>
          </div>

          {/* Performance Rating Card */}
          <div
            className="bg-white/70 backdrop-blur-lg rounded-2xl p-5 shadow-sm border border-pink-100/50 mb-5 animate-scale-in"
            style={{ animationDelay: "0.1s" }}
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 bg-gradient-to-br from-pink-400 to-rose-400 rounded-lg flex items-center justify-center shadow-sm">
                <span className="text-white text-xs font-bold">📊</span>
              </div>
              <h3 className="font-semibold text-gray-800">
                การประเมินประสิทธิภาพ
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <StarRating
                  label="ความแม่นยำของการวิเคราะห์ผิว"
                  value={ratings.accuracy}
                  onChange={(v) => handleRating("accuracy", v)}
                />
              </div>

              <div className="border-t border-pink-50 pt-3">
                <StarRating
                  label="ความง่ายในการใช้งาน (UI/UX)"
                  value={ratings.usability}
                  onChange={(v) => handleRating("usability", v)}
                />
              </div>

              <div className="border-t border-pink-50 pt-3">
                <StarRating
                  label="ความเร็วในการประมวลผล"
                  value={ratings.speed}
                  onChange={(v) => handleRating("speed", v)}
                />
              </div>
            </div>
          </div>

          {/* Text Feedback Card */}
          <div
            className="bg-white/70 backdrop-blur-lg rounded-2xl p-5 shadow-sm border border-pink-100/50 mb-6 animate-scale-in"
            style={{ animationDelay: "0.2s" }}
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 bg-gradient-to-br from-pink-400 to-rose-400 rounded-lg flex items-center justify-center shadow-sm">
                <span className="text-white text-xs font-bold">💬</span>
              </div>
              <h3 className="font-semibold text-gray-800">
                ความคิดเห็นเพิ่มเติม
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
                  สิ่งที่ประทับใจที่สุด
                  <span className="text-pink-400">*</span>
                </label>
                <textarea
                  value={texts.liked}
                  onChange={(e) => handleText("liked", e.target.value)}
                  placeholder="บอกเราหน่อยว่าคุณชอบอะไร..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-pink-100 bg-white/80 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-300 transition-all resize-none"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                  จุดที่พบปัญหา
                </label>
                <textarea
                  value={texts.problems}
                  onChange={(e) => handleText("problems", e.target.value)}
                  placeholder="ระบุปัญหาที่คุณพบเพื่อให้เราแก้ไข..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-pink-100 bg-white/80 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-300 transition-all resize-none"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                  ฟีเจอร์ที่อยากให้เพิ่มในอนาคต
                </label>
                <textarea
                  value={texts.features}
                  onChange={(e) => handleText("features", e.target.value)}
                  placeholder="ฟีเจอร์ไหนที่จะช่วยให้คุณดูแลผิวได้ดีขึ้น?..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-pink-100 bg-white/80 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-300 transition-all resize-none"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
            className={`w-full py-4 rounded-2xl font-semibold text-white text-base flex items-center justify-center gap-2 shadow-lg transition-all duration-300 ${
              canSubmit && !submitting
                ? "bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]"
                : "bg-gray-300 cursor-not-allowed"
            }`}
          >
            {submitting ? (
              <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Send size={18} />
                ส่งความคิดเห็นของคุณ
              </>
            )}
          </button>

          {/* Footer */}
          <p className="text-center text-xs text-gray-400 mt-4 mb-2">
            LUMINA SKINCARE INTELLIGENCE © 2024
          </p>
        </div>
      </div>
    </div>
  );
}
