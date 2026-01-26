import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Camera, SwitchCamera, Image, X } from 'lucide-react';

const CameraCapture = ({ onCapture, onCancel }) => {
  const webcamRef = useRef(null);
  const fileInputRef = useRef(null);
  const [facingMode, setFacingMode] = useState("user"); // "user" or "environment"
  const [isCameraReady, setIsCameraReady] = useState(false);

  const videoConstraints = {
    facingMode: facingMode,
    aspectRatio: 9/16, // Portrait aspect ratio
  };

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
        // Convert base64 to blob/file if needed, but for preview we can just pass the string
        // For consistency with File object, we might want to convert, but let's pass the data URL for now
        // and let App.jsx handle the conversion if needed, or we adapt.
        // Actually App.jsx expects a File object (initially), but verify flow.
        // Let's convert base64 to File to keep it consistent with value passed from <input type="file">
        fetch(imageSrc)
            .then(res => res.blob())
            .then(blob => {
                const file = new File([blob], "camera-capture.jpg", { type: "image/jpeg" });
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
    setFacingMode(prev => prev === "user" ? "environment" : "user");
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col h-screen">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-30 pt-safe-top px-4 py-4 flex justify-between items-center text-white bg-gradient-to-b from-black/50 to-transparent">
        <button onClick={onCancel} className="bg-white/20 backdrop-blur-md p-2 rounded-full hover:bg-white/30 transition">
            <X size={24} />
        </button>
        <div className="bg-black/30 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10">
            <span className="text-xs font-medium tracking-wide">FACE ANALYSIS</span>
        </div>
        <div className="w-10"></div>
      </div>

      {/* Camera View */}
      <div className="relative flex-1 bg-gray-900 w-full overflow-hidden">
        {!isCameraReady && (
            <div className="absolute inset-0 flex items-center justify-center text-white/50 z-0">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <p className="text-sm">Starting Camera...</p>
                </div>
            </div>
        )}
        
        {/* Webcam Container - Force Full Cover */}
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
        
        {/* Face Overlay Mask */}
        <div className="absolute inset-0 z-20 pointer-events-none flex flex-col items-center justify-center">
            {/* The oval mask - creating a "hole" effect using visual trickery or just a border */}
            <div className="relative w-64 h-84 border-2 border-white/90 rounded-[50%] shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]">
                {/* Scanning line animation hint */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-3 bg-red-400 rounded-full -mt-1 shadow-[0_0_10px_rgba(248,113,113,0.8)]"></div>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-3 bg-red-400 rounded-full -mb-1 shadow-[0_0_10px_rgba(248,113,113,0.8)]"></div>
                
                {/* Corner markers */}
                <div className="absolute top-12 left-0 w-1.5 h-12 border-l-2 border-white/60 rounded-l-full"></div>
                <div className="absolute top-12 right-0 w-1.5 h-12 border-r-2 border-white/60 rounded-r-full"></div>
            </div>
            
            <p className="absolute bottom-1/4 text-white/90 text-sm font-medium text-shadow drop-shadow-md px-6 text-center bg-black/40 backdrop-blur-sm py-2 rounded-full mt-8">
                Align your face within the frame
            </p>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="h-auto bg-black pt-6 pb-8 px-10 flex items-center justify-between z-30 pb-safe-bottom">
        {/* Upload Button - Properly Hidden Input */}
        <div className="relative">
            <button 
                onClick={() => fileInputRef.current.click()}
                className="w-12 h-12 rounded-full bg-gray-800 text-white flex items-center justify-center hover:bg-gray-700 transition border border-gray-700"
            >
                <Image size={24} />
            </button>
            <input 
                type="file" 
                ref={fileInputRef}
                accept="image/*"
                className="hidden" 
                style={{ display: 'none' }} // Force hide inline as backup
                onChange={handleFileUpload}
            />
        </div>

        {/* Capture Button */}
        <button 
            onClick={capture}
            className="w-20 h-20 rounded-full border-4 border-white/30 flex items-center justify-center p-1.5 hover:scale-105 transition active:scale-95 touch-manipulation"
        >
            <div className="w-full h-full bg-white rounded-full shadow-[0_0_20px_rgba(255,255,255,0.4)]"></div>
        </button>

        {/* Switch Camera */}
        <button 
            onClick={toggleCamera}
            className="w-12 h-12 rounded-full bg-gray-800 text-white flex items-center justify-center hover:bg-gray-700 transition border border-gray-700"
        >
            <SwitchCamera size={24} />
        </button>
      </div>
    </div>
  );
};

export default CameraCapture;
