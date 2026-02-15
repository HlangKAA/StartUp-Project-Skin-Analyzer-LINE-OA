import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
const luminaLogo = "https://media.discordapp.net/attachments/855410559401852939/1472460195279011893/Lumina.png?ex=6992a6eb&is=6991556b&hm=1e52103bfd15f5426175a34eb5c424d82509786cd213047d833cd9f90497c1d6&=&format=webp&quality=lossless&width=989&height=989";

const LoadingPage = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Simulate loading progress
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        // Increment by random amount to make it look realistic
        const increment = Math.random() * 5 + 1;
        return Math.min(prev + increment, 100);
      });
    }, 50);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (progress >= 100) {
      // Add a small delay before navigating to smooth the transition
      const timeout = setTimeout(() => {
        navigate("/welcome", { replace: true });
      }, 800);
      return () => clearTimeout(timeout);
    }
  }, [progress, navigate]);

  return (
    <div className="fixed inset-0 bg-[#f4a4b4] flex flex-col items-center justify-center z-50 text-white font-kanit overflow-hidden">
      {/* Circle Container */}
      <div className="relative mb-8">
        <div className="w-48 h-48 rounded-full border-[3px] border-white flex items-center justify-center shadow-lg bg-white/10 backdrop-blur-sm">
          {/* Logo */}
          <img
            src={luminaLogo}
            alt="Lumina Logo"
            className="w-24 h-auto object-contain"
          />
        </div>
        {/* Subtle glow/pulse effect */}
        <div className="absolute inset-0 rounded-full border border-white/30 animate-ping opacity-20"></div>
      </div>

      {/* Progress & Text */}
      <div className="text-center flex flex-col items-center">
        <div className="text-5xl font-bold mb-4 drop-shadow-md">
          {Math.floor(progress)}%
        </div>
        <div className="text-2xl tracking-[0.2em] font-medium mb-24 drop-shadow-sm">
          LUMINA
        </div>
        
        <div className="absolute bottom-16 opacity-90 font-light tracking-wide text-sm animate-pulse">
          กำลังประมวลผลข้อมูล...
        </div>
        
        <div className="absolute bottom-6 w-32 h-1 bg-white/30 rounded-full overflow-hidden">
             <div className="h-full bg-white rounded-full transition-all duration-300 ease-out" style={{ width: `${progress}%` }}></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingPage;
