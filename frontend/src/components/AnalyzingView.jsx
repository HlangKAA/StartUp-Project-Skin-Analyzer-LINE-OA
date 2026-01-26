import React, { useEffect, useState } from 'react';

const AnalyzingView = ({ imageSrc }) => {
  const [phase, setPhase] = useState("Scanning skin surface..."); // Phases: Scanning, Detecting, Analyzing

  useEffect(() => {
    // Phase timer
    const phaseTimer = setTimeout(() => setPhase("Detecting pores & texture..."), 1500);
    const phaseTimer2 = setTimeout(() => setPhase("Finalizing analysis..."), 3000);
    
    return () => {
        clearTimeout(phaseTimer);
        clearTimeout(phaseTimer2);
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center">
        <div className="relative w-full max-w-sm aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl mx-4">
            {/* Background Image */}
            <img 
                src={imageSrc} 
                alt="Analyzing" 
                className="w-full h-full object-cover opacity-60"
            />
            
            {/* Grid Overlay */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
            <div className="absolute inset-0" 
                style={{ 
                    backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)',
                    backgroundSize: '40px 40px'
                }}
            ></div>

            {/* Scanning Line */}
            <div className="absolute left-0 right-0 h-1 bg-blue-400 shadow-[0_0_15px_rgba(59,130,246,1)] z-10 animate-scan"></div>
            
            {/* Face Target Animation (Center) */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-64 border border-blue-400/30 rounded-[40%] animate-pulse">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-blue-400"></div>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-blue-400"></div>
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-0.5 bg-blue-400"></div>
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-0.5 bg-blue-400"></div>
            </div>

            {/* Analysis Points (randomly appearing) */}
            <div className="absolute top-1/3 left-1/3 w-2 h-2 bg-green-400 rounded-full animate-ping"></div>
            <div className="absolute bottom-1/3 right-1/3 w-2 h-2 bg-yellow-400 rounded-full animate-ping delay-100"></div>
        </div>

        {/* Text Status */}
        <div className="mt-8 text-center text-white z-10">
            <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <h2 className="text-xl font-bold tracking-wide">ANALYZING</h2>
            </div>
            <p className="text-white/60 text-sm font-mono tracking-wider uppercase animate-pulse">
                {phase}
            </p>
        </div>
    </div>
  );
};

export default AnalyzingView;
