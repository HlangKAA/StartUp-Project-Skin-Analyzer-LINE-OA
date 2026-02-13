import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { User, History, Camera, Settings, Edit2, Save, X, Calendar, Smile, ChevronRight } from "lucide-react";
import { useLiff } from "@context/LiffContext";
import { getUserProfile, updateUserProfile, getUserHistory } from "@services/api";

const ProfilePage = () => {
  const navigate = useNavigate();
  const { lineProfile, isLoggedIn, isLiffReady } = useLiff();
  // const { t } = useLanguage(); // Removed unused import

  const [dbProfile, setDbProfile] = useState(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [formData, setFormData] = useState({
    display_name: "",
    gender: "",
    birth_date: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [historyStats, setHistoryStats] = useState({ count: 0, latest: "-" });

  // Fetch user profile from backend when LIFF is ready
  useEffect(() => {
    const fetchProfile = async () => {
      if (isLiffReady && lineProfile?.userId) {
        setIsLoading(true);
        try {
          const [profileData, historyData] = await Promise.all([
            getUserProfile(lineProfile.userId),
            getUserHistory(lineProfile.userId)
          ]);

          if (profileData) {
            setDbProfile(profileData);
            const initialDisplayName = profileData.display_name || lineProfile.displayName;
            setFormData({
              display_name: initialDisplayName,
              gender: profileData.gender || "",
              birth_date: profileData.birth_date || "",
            });
          }

          if (historyData) {
             setHistoryStats({
               count: historyData.length,
               latest: historyData.length > 0 ? historyData[0].skin_type : "-"
             });
          }

        } catch (error) {
          console.error("Failed to fetch profile/history", error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchProfile();
  }, [isLiffReady, lineProfile]);

  const handleSave = async () => {
    if (!lineProfile?.userId) {
      Swal.fire({
        icon: "warning",
        title: "ไม่สามารถบันทึกได้",
        text: "ไม่พบข้อมูลผู้ใช้ LINE (Guest Mode)",
        confirmButtonColor: "#F48FB1",
      });
      return;
    }

    setIsLoading(true);
    try {
      const updatedData = {
        display_name: formData.display_name || lineProfile.displayName, 
        gender: formData.gender,
        birth_date: formData.birth_date || null,
        picture_url: lineProfile.pictureUrl || null
      };

      const response = await updateUserProfile(lineProfile.userId, updatedData);
      
      if (response && response.success) {
        setDbProfile(response.user);
        setIsEditingName(false);
        Swal.fire({
          icon: "success",
          title: "บันทึกสำเร็จ!",
          text: "ข้อมูลโปรไฟล์ของคุณถูกอัปเดตแล้วค่ะ ✨",
          confirmButtonColor: "#F48FB1",
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "บันทึกไม่สำเร็จ",
          text: "กรุณาลองใหม่อีกครั้งค่ะ",
          confirmButtonColor: "#F48FB1",
        });
      }
    } catch (error) {
      console.error("Failed to update profile", error);
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่ค่ะ",
        confirmButtonColor: "#F48FB1",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const currentDisplayName = dbProfile?.display_name || lineProfile?.displayName || "ผู้ใช้งาน";
  const currentPictureUrl = dbProfile?.picture_url || lineProfile?.pictureUrl;

  return (
    <div className="px-4 py-6 animate-fade-in pb-24">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-pink-400 to-pink-500 rounded-3xl p-6 text-white text-center mb-6 shadow-lg">
        <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-white/20 backdrop-blur-sm border-4 border-white/30 overflow-hidden relative">
          {currentPictureUrl ? (
            <img
              src={currentPictureUrl}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <User size={40} className="text-white/70" />
            </div>
          )}
        </div>

        {/* Name Section */}
        <div className="flex items-center justify-center gap-2 mb-1 min-h-[40px]">
          {isEditingName ? (
            <div className="flex items-center gap-2 bg-white/20 rounded-lg p-1">
              <input
                type="text"
                value={formData.display_name}
                onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                className="bg-transparent border-none text-white placeholder-white/50 text-center focus:ring-0 w-32 font-bold"
                placeholder="ชื่อของคุณ"
                autoFocus
              />
              <button onClick={handleSave} className="p-1 hover:bg-white/20 rounded-full">
                <Save size={16} />
              </button>
              <button 
                onClick={() => {
                  setIsEditingName(false);
                  setFormData(prev => ({ ...prev, display_name: currentDisplayName }));
                }} 
                className="p-1 hover:bg-white/20 rounded-full"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-bold truncate max-w-[200px]">
                {currentDisplayName}
              </h2>
              <button 
                onClick={() => setIsEditingName(true)}
                className="opacity-70 hover:opacity-100 transition-opacity"
              >
                <Edit2 size={16} />
              </button>
            </>
          )}
        </div>

        <p className="text-pink-100 text-sm">
          {isLoggedIn ? "LINE Connected" : "Guest Mode"}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 text-center shadow-sm border border-pink-100">
          <div className="text-3xl font-bold text-pink-500 mb-1">{historyStats.count}</div>
          <div className="text-sm text-gray-500">การวิเคราะห์</div>
        </div>
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 text-center shadow-sm border border-pink-100">
          <div className="text-3xl font-bold text-pink-500 mb-1 capitalize truncate px-2">
            {(() => {
              const type = historyStats.latest?.toLowerCase();
              const skinTypeMap = {
                "oily": "ผิวมัน",
                "dry": "ผิวแห้ง",
                "normal": "ผิวปกติ",
                "combination": "ผิวผสม",
                "sensitive": "ผิวแพ้ง่าย",
                "-": "-"
              };
              return skinTypeMap[type] || historyStats.latest;
            })()}
          </div>
          <div className="text-sm text-gray-500">ผิวหน้าล่าสุด</div>
        </div>
      </div>

      {/* Personal Info Settings */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 shadow-sm border border-pink-100 mb-6">
        <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <Settings size={18} className="text-pink-500" />
          ข้อมูลส่วนตัว
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-500 mb-1 flex items-center gap-1">
              <Smile size={14} /> เพศ
            </label>
            <select
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              className="w-full bg-pink-50/50 border border-pink-100 rounded-xl px-4 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-200 transition-all"
            >
              <option value="">ระบุเพศ</option>
              <option value="male">ชาย</option>
              <option value="female">หญิง</option>
              <option value="lgbtq">LGTBQ+</option>
              <option value="not_specified">ไม่ระบุ</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-500 mb-1 flex items-center gap-1">
              <Calendar size={14} /> วันเกิด
            </label>
            <input
              type="date"
              value={formData.birth_date}
              onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
              className="w-full bg-pink-50/50 border border-pink-100 rounded-xl px-4 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-200 transition-all"
            />
          </div>

          <button 
            onClick={handleSave}
            disabled={isLoading}
            className="w-full bg-pink-100 text-pink-600 py-2 rounded-xl font-medium mt-2 hover:bg-pink-200 transition-colors disabled:opacity-50"
          >
            {isLoading ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
          </button>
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

        <button 
          onClick={() => navigate("/history")}
          className="w-full bg-white/80 backdrop-blur-sm text-gray-700 py-4 rounded-2xl font-medium flex items-center justify-center gap-2 border border-pink-100 shadow-sm hover:bg-white transition-colors"
        >
          <History size={20} />
          ดูประวัติการวิเคราะห์
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;
