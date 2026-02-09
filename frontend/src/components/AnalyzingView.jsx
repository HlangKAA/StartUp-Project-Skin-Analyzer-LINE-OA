import { useEffect, useState } from "react";

const AnalyzingView = ({ imageSrc }) => {
  const [phase, setPhase] = useState("กำลังสแกนผิวหน้า...");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Progress animation
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 15;
      });
    }, 300);

    // Phase changes
    const phaseTimer1 = setTimeout(() => {
      setPhase("กำลังตรวจจับรูขุมขน...");
    }, 1500);
    const phaseTimer2 = setTimeout(() => {
      setPhase("กำลังวิเคราะห์สภาพผิว...");
    }, 3000);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(phaseTimer1);
      clearTimeout(phaseTimer2);
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-pink-100 to-white z-50 flex flex-col items-center justify-center p-6">
      {/* Image Preview with Scanning Effect */}
      <div className="relative w-full max-w-xs aspect-square rounded-3xl overflow-hidden shadow-2xl mb-8">
        {/* Background Image */}
        <img
          src={imageSrc}
          alt="Analyzing"
          className="w-full h-full object-cover"
        />

        {/* Pink Overlay */}
        <div className="absolute inset-0 bg-pink-400/20"></div>

        {/* Scanning Line - Pink Theme */}
        <div className="absolute left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-pink-500 to-transparent shadow-[0_0_20px_rgba(236,72,153,0.8)] z-10 animate-scan"></div>

        {/* Face Frame */}
        <div className="absolute inset-8 border-2 border-pink-400/50 rounded-[40%] animate-pulse"></div>

        {/* Corner indicators */}
        <div className="absolute top-4 left-4 w-8 h-8 border-l-3 border-t-3 border-pink-500 rounded-tl-lg"></div>
        <div className="absolute top-4 right-4 w-8 h-8 border-r-3 border-t-3 border-pink-500 rounded-tr-lg"></div>
        <div className="absolute bottom-4 left-4 w-8 h-8 border-l-3 border-b-3 border-pink-500 rounded-bl-lg"></div>
        <div className="absolute bottom-4 right-4 w-8 h-8 border-r-3 border-b-3 border-pink-500 rounded-br-lg"></div>

        {/* Analysis Points */}
        <div className="absolute top-1/3 left-1/3 w-3 h-3 bg-green-400 rounded-full animate-ping shadow-lg"></div>
        <div
          className="absolute top-1/2 right-1/3 w-3 h-3 bg-pink-400 rounded-full animate-ping shadow-lg"
          style={{ animationDelay: "0.3s" }}
        ></div>
        <div
          className="absolute bottom-1/3 left-1/2 w-3 h-3 bg-yellow-400 rounded-full animate-ping shadow-lg"
          style={{ animationDelay: "0.6s" }}
        ></div>
      </div>

      {/* Progress Section */}
      <div className="text-center w-full max-w-xs">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          กำลังวิเคราะห์...
        </h2>
        <p className="text-pink-500 text-sm font-medium mb-6 animate-pulse">
          {phase}
        </p>

        {/* Progress Bar */}
        <div className="w-full h-3 bg-pink-100 rounded-full overflow-hidden mb-3">
          <div
            className="h-full bg-gradient-to-r from-pink-400 to-pink-500 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${Math.min(progress, 100)}%` }}
          ></div>
        </div>
        <p className="text-gray-500 text-sm">
          {Math.round(Math.min(progress, 100))}%
        </p>

        {/* Loading indicator */}
        <div className="flex justify-center mt-6">
          <div className="flex gap-1">
            <div
              className="w-2 h-2 bg-pink-400 rounded-full animate-bounce"
              style={{ animationDelay: "0ms" }}
            ></div>
            <div
              className="w-2 h-2 bg-pink-400 rounded-full animate-bounce"
              style={{ animationDelay: "150ms" }}
            ></div>
            <div
              className="w-2 h-2 bg-pink-400 rounded-full animate-bounce"
              style={{ animationDelay: "300ms" }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyzingView;
