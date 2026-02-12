import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Calendar, Search } from "lucide-react";
import { useLiff } from "@context/LiffContext";
import { getUserHistory } from "@services/api";

const HistoryPage = () => {
  const navigate = useNavigate();
  const { lineProfile, isLiffReady } = useLiff();
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      if (isLiffReady && lineProfile?.userId) {
        try {
          const data = await getUserHistory(lineProfile.userId);
          setHistory(data || []);
        } catch (error) {
          console.error("Failed to fetch history", error);
        } finally {
          setIsLoading(false);
        }
      } else if (isLiffReady && !lineProfile?.userId) {
         // Guest mode or not logged in properly
         setIsLoading(false);
      }
    };

    fetchHistory();
  }, [isLiffReady, lineProfile]);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getSkinTypeColor = (type) => {
    switch (type?.toLowerCase()) {
      case "oily": return "text-orange-500 bg-orange-50";
      case "dry": return "text-blue-500 bg-blue-50";
      case "normal": return "text-green-500 bg-green-50";
      case "combination": return "text-purple-500 bg-purple-50";
      case "sensitive": return "text-pink-500 bg-pink-50";
      default: return "text-gray-500 bg-gray-50";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 animate-fade-in">


      {/* Custom Header for History Page */}
      <div className="bg-white sticky top-0 z-10 px-4 h-14 flex items-center border-b border-gray-100 shadow-sm">
        <button
          onClick={() => navigate(-1)}
          className="p-2 -ml-2 text-pink-500 hover:bg-pink-50 rounded-full transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        <h1 className="flex-1 text-center font-bold text-lg text-gray-800 mr-8">
          ประวัติการวิเคราะห์
        </h1>
      </div>

      <div className="p-4 max-w-md mx-auto">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white p-4 rounded-xl shadow-sm animate-pulse h-24" />
            ))}
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search size={24} className="text-gray-400" />
            </div>
            <h3 className="text-gray-800 font-medium mb-1">ยังไม่มีประวัติการวิเคราะห์</h3>
            <p className="text-gray-500 text-sm">เริ่มต้นวิเคราะห์ผิวของคุณได้เลย</p>
            <button
               onClick={() => navigate("/camera")}
               className="mt-6 px-6 py-2 bg-pink-500 text-white rounded-full text-sm font-medium shadow-md hover:bg-pink-600 transition-colors"
            >
              สแกนผิวตอนนี้
            </button>
          </div>
        ) : (
          <div className="space-y-3">
             {history.map((record) => {
               const colorClass = getSkinTypeColor(record.skin_type);
               // Localize Skin Type
               const skinTypeMap = {
                 "oily": "ผิวมัน",
                 "dry": "ผิวแห้ง",
                 "normal": "ผิวปกติ",
                 "combination": "ผิวผสม",
                 "sensitive": "ผิวแพ้ง่าย"
               };
               const displaySkinType = skinTypeMap[record.skin_type?.toLowerCase()] || record.skin_type;

               return (
                 <div key={record.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                   <div>
                     <div className="flex items-center gap-2 mb-1">
                       <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold uppercase ${colorClass}`}>
                         {displaySkinType}
                       </span>
                     </div>
                     <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                       <Calendar size={12} />
                       {formatDate(record.created_at)}
                     </div>
                   </div>
                   
                   {/* Optional: Add a chevron or button to view full result details if implemented */}
                   {/* <ChevronRight size={18} className="text-gray-300" /> */}
                 </div>
               );
             })}
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;
