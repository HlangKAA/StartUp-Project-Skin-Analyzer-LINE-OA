import React from "react";
import { useNavigate } from "react-router-dom";
import { User, History, Camera, Settings } from "lucide-react";
import { useLiff } from "@context/LiffContext";
import { useLanguage } from "@context/LanguageContext";

const ProfilePage = () => {
  const navigate = useNavigate();
  const { profile, isLoggedIn } = useLiff();
  const { t } = useLanguage();

  return (
    <div className="px-4 py-6 animate-fade-in">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-pink-400 to-pink-500 rounded-3xl p-6 text-white text-center mb-6 shadow-lg">
        <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-white/20 backdrop-blur-sm border-4 border-white/30 overflow-hidden">
          {profile?.pictureUrl ? (
            <img
              src={profile.pictureUrl}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <User size={40} className="text-white/70" />
            </div>
          )}
        </div>
        <h2 className="text-xl font-bold mb-1">
          {profile?.displayName || "ผู้ใช้งาน"}
        </h2>
        <p className="text-pink-100 text-sm">
          {isLoggedIn ? "LINE Connected" : "Guest Mode"}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 text-center shadow-sm border border-pink-100">
          <div className="text-3xl font-bold text-pink-500 mb-1">0</div>
          <div className="text-sm text-gray-500">การวิเคราะห์</div>
        </div>
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 text-center shadow-sm border border-pink-100">
          <div className="text-3xl font-bold text-pink-500 mb-1">-</div>
          <div className="text-sm text-gray-500">ผิวหน้าล่าสุด</div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          onClick={() => navigate("/camera")}
          className="w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-transform"
        >
          <Camera size={20} />
          เริ่มวิเคราะห์ผิวหน้า
        </button>

        <button className="w-full bg-white/80 backdrop-blur-sm text-gray-700 py-4 rounded-2xl font-medium flex items-center justify-center gap-2 border border-pink-100 shadow-sm hover:bg-white transition-colors">
          <History size={20} />
          ดูประวัติการวิเคราะห์
        </button>

        <button className="w-full bg-white/80 backdrop-blur-sm text-gray-700 py-4 rounded-2xl font-medium flex items-center justify-center gap-2 border border-pink-100 shadow-sm hover:bg-white transition-colors">
          <Settings size={20} />
          ตั้งค่า
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;
