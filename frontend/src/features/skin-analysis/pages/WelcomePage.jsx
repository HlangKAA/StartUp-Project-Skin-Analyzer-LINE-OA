import React from "react";
import { useNavigate } from "react-router-dom";
import { Camera } from "lucide-react";

const WelcomePage = () => {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate("/camera");
  };

  return (
    <div className="container justify-center items-center text-center fade-in px-6">
      <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mb-8 shadow-lg relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-tr from-purple-100 to-pink-100 opacity-50"></div>
        <span className="text-5xl animate-pulse">✨</span>
      </div>
      <h1 className="text-4xl font-bold mb-3 bg-clip-text text-transparent bg-linear-to-r from-primary-color to-secondary-color">
        Lumina
      </h1>
      <p className="text-gray-500 mb-10 max-w-xs leading-relaxed">
        Unlock your skin's true potential with AI-powered analysis tailored just
        for you.
      </p>
      <button
        onClick={handleStart}
        className="btn-primary w-full max-w-xs shadow-xl flex items-center justify-center gap-2 hover:scale-105 transition-transform"
      >
        <Camera size={20} />
        Begin Your Journey
      </button>
    </div>
  );
};

export default WelcomePage;
