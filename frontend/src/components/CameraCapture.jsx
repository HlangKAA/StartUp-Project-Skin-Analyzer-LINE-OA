import React, { useRef, useState, useCallback } from "react";
import Webcam from "react-webcam";
import { Camera, SwitchCamera, Image, X, Lightbulb } from "lucide-react";

const CameraCapture = ({ onCapture, onCancel }) => {
  const webcamRef = useRef(null);
  const fileInputRef = useRef(null);
  const [facingMode, setFacingMode] = useState("user");
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [showTips, setShowTips] = useState(false);

  const videoConstraints = {
    facingMode: facingMode,
  };

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
      fetch(imageSrc)
        .then((res) => res.blob())
        .then((blob) => {
          const file = new File([blob], "camera-capture.jpg", {
            type: "image/jpeg",
          });
          onCapture(file);
        });
    }
  }, [webcamRef, onCapture]);

  const handleFileUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      onCapture(e.target.files[0]);
    }
  };

  const toggleCamera = () => {
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"));
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col h-screen">
      {/* Top Bar - Pink Theme */}
      <div className="absolute top-0 left-0 right-0 z-30 pt-safe-top px-4 py-4 flex justify-between items-center">
        <button
          onClick={onCancel}
          className="bg-white/20 backdrop-blur-md p-2.5 rounded-full hover:bg-white/30 transition"
        >
          <X size={22} className="text-white" />
        </button>
        <div className="bg-gradient-to-r from-pink-400 to-pink-500 px-5 py-2 rounded-full shadow-lg">
          <span className="text-white text-sm font-semibold">Lumina Check</span>
        </div>
        <button
          onClick={() => setShowTips(!showTips)}
          className="bg-white/20 backdrop-blur-md p-2.5 rounded-full hover:bg-white/30 transition"
        >
          <Lightbulb size={22} className="text-yellow-300" />
        </button>
      </div>

      {/* Photo Tips Modal */}
      {showTips && (
        <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-xs w-full shadow-2xl">
            <div className="text-center mb-4">
              <div className="w-14 h-14 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Camera size={28} className="text-pink-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">
                เคล็ดลับในการถ่ายรูป
              </h3>
            </div>
            <div className="space-y-3 text-sm text-gray-600 mb-6">
              <p className="flex items-start gap-2">
                <span className="text-green-500">✓</span>
                ถ่ายในที่มีแสงสว่างเพียงพอ
              </p>
              <p className="flex items-start gap-2">
                <span className="text-green-500">✓</span>
                ถ่ายตรงหน้าตรง ไม่เอียง
              </p>
              <p className="flex items-start gap-2">
                <span className="text-green-500">✓</span>
                ไม่ใส่แว่นตา/หมวก/ผ้าปิด
              </p>
              <p className="flex items-start gap-2">
                <span className="text-green-500">✓</span>
                ไม่แต่งหน้าเข้มจนเกินไป
              </p>
            </div>
            <button
              onClick={() => setShowTips(false)}
              className="w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white py-3 rounded-xl font-semibold"
            >
              เข้าใจแล้ว
            </button>
          </div>
        </div>
      )}

      {/* Camera View */}
      <div className="relative flex-1 bg-gray-900 w-full overflow-hidden">
        {!isCameraReady && (
          <div className="absolute inset-0 flex items-center justify-center text-white/50 z-0">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-3 border-pink-300/30 border-t-pink-400 rounded-full animate-spin"></div>
              <p className="text-sm">กำลังเปิดกล้อง...</p>
            </div>
          </div>
        )}

        {/* Webcam */}
        <div className="absolute inset-0 z-10">
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            videoConstraints={videoConstraints}
            className="w-full h-full object-cover"
            onUserMedia={() => setIsCameraReady(true)}
            mirrored={facingMode === "user"}
            forceScreenshotSourceSize={true}
          />
        </div>

        {/* Face Overlay - Corner Brackets Style */}
        <div className="absolute inset-0 z-20 pointer-events-none flex flex-col items-center justify-center">
          {/* Darkened overlay with transparent center */}
          <div className="absolute inset-0 bg-black/40"></div>

          {/* Face frame container */}
          <div className="relative w-64 h-80">
            {/* Clear center area */}
            <div className="absolute inset-0 bg-black/0 rounded-[40%] shadow-[0_0_0_9999px_rgba(0,0,0,0.4)]"></div>

            {/* Corner brackets - Top Left */}
            <div className="absolute top-0 left-4">
              <div className="w-12 h-1 bg-white rounded-full"></div>
              <div className="w-1 h-12 bg-white rounded-full"></div>
            </div>

            {/* Corner brackets - Top Right */}
            <div className="absolute top-0 right-4 flex flex-col items-end">
              <div className="w-12 h-1 bg-white rounded-full"></div>
              <div className="w-1 h-12 bg-white rounded-full self-end"></div>
            </div>

            {/* Corner brackets - Bottom Left */}
            <div className="absolute bottom-0 left-4 flex flex-col justify-end">
              <div className="w-1 h-12 bg-white rounded-full"></div>
              <div className="w-12 h-1 bg-white rounded-full"></div>
            </div>

            {/* Corner brackets - Bottom Right */}
            <div className="absolute bottom-0 right-4 flex flex-col items-end justify-end">
              <div className="w-1 h-12 bg-white rounded-full self-end"></div>
              <div className="w-12 h-1 bg-white rounded-full"></div>
            </div>
          </div>

          {/* Instruction text */}
          <div className="absolute bottom-32 left-0 right-0 flex justify-center">
            <div className="bg-pink-500/90 backdrop-blur-sm px-5 py-2.5 rounded-full">
              <p className="text-white text-sm font-medium">
                วางใบหน้าให้อยู่ในกรอบ
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Controls - Pink Theme */}
      <div className="bg-gradient-to-t from-pink-50 to-white pt-6 pb-8 px-10 flex items-center justify-between z-30 pb-safe-bottom">
        {/* Upload Button */}
        <div className="relative">
          <button
            onClick={() => fileInputRef.current.click()}
            className="w-14 h-14 rounded-full bg-pink-100 text-pink-500 flex items-center justify-center hover:bg-pink-200 transition shadow-lg"
          >
            <Image size={24} />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>

        {/* Capture Button - Pink Ring */}
        <button
          onClick={capture}
          className="w-20 h-20 rounded-full border-4 border-pink-400 flex items-center justify-center p-1.5 hover:scale-105 transition active:scale-95 touch-manipulation shadow-lg"
        >
          <div className="w-full h-full bg-gradient-to-br from-pink-400 to-pink-500 rounded-full shadow-inner flex items-center justify-center">
            <Camera size={28} className="text-white" />
          </div>
        </button>

        {/* Switch Camera */}
        <button
          onClick={toggleCamera}
          className="w-14 h-14 rounded-full bg-pink-100 text-pink-500 flex items-center justify-center hover:bg-pink-200 transition shadow-lg"
        >
          <SwitchCamera size={24} />
        </button>
      </div>
    </div>
  );
};

export default CameraCapture;
