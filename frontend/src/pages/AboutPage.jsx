import React from "react";
import { Info, Sparkles, Shield, MessageCircle } from "lucide-react";
const luminaLogo = "https://media.discordapp.net/attachments/855410559401852939/1472460195279011893/Lumina.png?ex=6992a6eb&is=6991556b&hm=1e52103bfd15f5426175a34eb5c424d82509786cd213047d833cd9f90497c1d6&=&format=webp&quality=lossless&width=989&height=989";

const AboutPage = () => {
  return (
    <div className="px-4 py-6 animate-fade-in">
      {/* App Logo & Title */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-pink-400 to-pink-500 rounded-3xl flex items-center justify-center shadow-lg relative overflow-hidden p-3">
          <div className="absolute inset-0 bg-white/20 backdrop-blur-sm"></div>
           <img
            src={luminaLogo}
            alt="Lumina Logo"
            className="w-full h-full object-contain drop-shadow-md relative z-10"
          />
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Lumina Check</h1>
        <p className="text-gray-500 text-sm">เวอร์ชัน 1.0.0</p>
      </div>

      {/* How it Works */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 mb-4 shadow-sm border border-pink-100">
        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Info size={18} className="text-pink-500" />
          วิธีการใช้งาน
        </h3>
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center shrink-0 text-pink-500 font-bold text-sm">
              1
            </div>
            <div>
              <p className="font-medium text-gray-800">ถ่ายรูปใบหน้า</p>
              <p className="text-sm text-gray-500">วางใบหน้าให้อยู่ในกรอบ</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center shrink-0 text-pink-500 font-bold text-sm">
              2
            </div>
            <div>
              <p className="font-medium text-gray-800">รอการวิเคราะห์</p>
              <p className="text-sm text-gray-500">AI วิเคราะห์สภาพผิวของคุณ</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center shrink-0 text-pink-500 font-bold text-sm">
              3
            </div>
            <div>
              <p className="font-medium text-gray-800">ดูผลลัพธ์</p>
              <p className="text-sm text-gray-500">รับคำแนะนำสำหรับผิวของคุณ</p>
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-yellow-50 backdrop-blur-sm rounded-3xl p-5 mb-4 border border-yellow-200">
        <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
          <Shield size={18} className="text-yellow-500" />
          ข้อจำกัดความรับผิดชอบ
        </h3>
        <p className="text-sm text-gray-600 leading-relaxed">
          ผลการวิเคราะห์เป็นเพียงการประเมินเบื้องต้นจาก AI เท่านั้น
          ไม่สามารถใช้แทนคำแนะนำจากแพทย์หรือผู้เชี่ยวชาญด้านผิวหนังได้
        </p>
      </div>

      {/* Contact */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 shadow-sm border border-pink-100">
        <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
          <MessageCircle size={18} className="text-pink-500" />
          ติดต่อเรา
        </h3>
        <p className="text-sm text-gray-600">
          หากมีคำถามหรือข้อเสนอแนะ สามารถติดต่อได้ผ่านทาง LINE Official Account
        </p>
      </div>
    </div>
  );
};

export default AboutPage;
