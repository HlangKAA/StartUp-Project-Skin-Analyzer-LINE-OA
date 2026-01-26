import React, { useState, useEffect } from 'react';
import liff from '@line/liff';
import { Camera, RefreshCw, User, ArrowRight } from 'lucide-react';
import ProductCarousel from './components/ProductCarousel';
import CameraCapture from './components/CameraCapture';
import AnalyzingView from './components/AnalyzingView';
import { analyzeSkin } from './api';

const LIFF_ID = "2008929241-MSyeJZR5"; // Placeholder

function App() {
  const [page, setPage] = useState('welcome'); // welcome, camera, analyzing, result
  const [lineProfile, setLineProfile] = useState(null);
  // eslint-disable-next-line no-unused-vars
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);

  useEffect(() => {
    // Initialize LIFF
    const initLiff = async () => {
        try {
            await liff.init({ liffId: LIFF_ID });
            if (liff.isLoggedIn()) {
                const profile = await liff.getProfile();
                setLineProfile(profile);
            } else {
                // In local dev without LIFF ID, we might mock this or force login
                // liff.login(); 
                console.log("Not logged in (or running locally)");
                // Mock profile for dev
                setLineProfile({ userId: "mock_user_123", displayName: "Test User" });
            }
        } catch (err) {
            console.error("LIFF Init Error", err);
             // Mock profile for dev if LIFF fails
            setLineProfile({ userId: "mock_user_123", displayName: "Test User" });
        }
    };
    initLiff();
  }, []);

  const handleStart = () => {
    setPage('camera');
  };

  const handleCapture = (file) => {
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setPage('analyzing');
    performAnalysis(file);
  };

  const performAnalysis = async (file) => {
    // Artificial delay to show the analyzing animation
    const analysisPromise = (async () => {
        const userId = lineProfile ? lineProfile.userId : "anonymous";
        return await analyzeSkin(file, userId);
    })();

    // Ensure animation plays for at least 4 seconds
    const minimumDelay = new Promise(resolve => setTimeout(resolve, 4000));

    try {
        const [result] = await Promise.all([analysisPromise, minimumDelay]);
        setAnalysisResult(result);
        setPage('result');
    } catch (err) {
        console.error("Analysis Failed", err);
        alert("Analysis failed. Please try again.");
        setPage('camera');
        setPreviewUrl(null);
    }
  };

  const renderWelcome = () => (
    <div className="container justify-center items-center text-center fade-in px-6">
       <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mb-8 shadow-lg relative overflow-hidden">
           <div className="absolute inset-0 bg-gradient-to-tr from-purple-100 to-pink-100 opacity-50"></div>
           <span className="text-5xl animate-pulse">✨</span>
       </div>
       <h1 className="text-4xl font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-primary-color to-secondary-color">
           Lumina
       </h1>
       <p className="text-gray-500 mb-10 max-w-xs leading-relaxed">
          Unlock your skin's true potential with AI-powered analysis tailored just for you.
       </p>
       <button onClick={handleStart} className="btn-primary w-full max-w-xs shadow-xl flex items-center justify-center gap-2 hover:scale-105 transition-transform">
          <Camera size={20} />
          Begin Your Journey
       </button>
    </div>
  );
  
  const handleSendToChat = async () => {
      if (!liff.isInClient()) {
          alert("This feature is only available within the LINE App.");
          return;
      }
      try {
          const { skin_type, recommendations } = analysisResult;
          await liff.sendMessages([
              {
                  type: "text",
                  text: `ผลการวิเคราะห์สภาพผิวของฉัน: ${skin_type}\n\nแนะนำ: ${recommendations.map(p => p.name).join(", ")}`
              }
          ]);
          alert("ส่งผลลัพธ์ไปที่แชทเรียบร้อยแล้ว!");
          liff.closeWindow();
      } catch (err) {
          console.error("Error sending message", err);
          alert("ไม่สามารถส่งข้อความได้ (กรุณาตรวจสอบสิทธิ์ Chat Message Write)");
      }
  };

  const renderResult = () => {
      if(!analysisResult) return null;
      const { skin_type, confidence, recommendations } = analysisResult;
      
      // Determine color scheme based on skin type
      const getSkinTypeColor = (type) => {
          const lowerType = type.toLowerCase();
          if (lowerType.includes('dry')) return { primary: '#3b82f6', light: '#dbeafe', emoji: '💧' }; // Blue
          if (lowerType.includes('oily')) return { primary: '#f59e0b', light: '#fef3c7', emoji: '✨' }; // Amber
          return { primary: '#10b981', light: '#d1fae5', emoji: '🌿' }; // Green for normal
      };
      
      const skinColor = getSkinTypeColor(skin_type);
      
      return (
        <div className="w-full min-h-screen bg-gray-50 pb-10 fade-in">
           {/* Hero Image Section */}
           <div className="relative w-full h-[400px]">
               {previewUrl ? (
                   <img src={previewUrl} className="w-full h-full object-cover" alt="User selfie" />
               ) : (
                   <div className="w-full h-full bg-gray-300 flex items-center justify-center">
                       <User size={64} className="text-gray-400" />
                   </div>
               )}
               <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
               
               {/* User Info Overlay */}
               <div className="absolute top-6 left-6 right-6 flex justify-between items-center text-white z-10">
                   <div className="flex items-center gap-3">
                       {lineProfile && lineProfile.pictureUrl ? (
                           <img src={lineProfile.pictureUrl} className="w-10 h-10 rounded-full border-2 border-white/50" alt="Profile" />
                       ) : (
                           <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md">
                               <User size={20} className="text-white"/>
                           </div>
                       )}
                       <div>
                           <p className="text-xs opacity-80 uppercase tracking-wider">Lumina</p>
                           <p className="font-bold text-sm shadow-black drop-shadow-md">{lineProfile ? lineProfile.displayName : 'Guest'}</p>
                       </div>
                   </div>
                   <button onClick={handleStart} className="bg-white/20 p-2.5 rounded-full backdrop-blur-md hover:bg-white/30 transition shadow-lg" aria-label="Restart">
                       <RefreshCw size={20} className="text-white" />
                   </button>
               </div>
           
               {/* Result Card Floating over Image */}
               <div className="absolute -bottom-24 left-4 right-4 z-10">
                   <div className="bg-white/95 backdrop-blur-xl text-center relative overflow-hidden shadow-2xl rounded-[32px] p-0">
                       {/* Color bar based on skin type */}
                       <div className="absolute top-0 left-0 w-full h-2" style={{ background: `linear-gradient(to right, ${skinColor.primary}, ${skinColor.light})` }} />
                       
                       <div className="pt-8 pb-6 px-6">
                           <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-4">YOUR SKIN ANALYSIS</p>
                           
                           <div className="flex items-center justify-center gap-6 mb-6">
                               {/* Large Skin Type Text */}
                               <div className="text-center">
                                   <div className="flex items-center justify-center gap-2">
                                       <span className="text-3xl">{skinColor.emoji}</span>
                                       <h2 className="text-4xl font-black text-gray-800 tracking-tight">
                                           {skin_type}
                                       </h2>
                                   </div>
                                   <p className="text-sm text-gray-500 mt-1 font-medium">Excellent Condition</p>
                               </div>
                           </div>

                           {/* Circular Score */}
                           <div className="flex items-center justify-center gap-4 bg-gray-50 rounded-2xl p-4">
                               <div className="relative w-16 h-16">
                                   <svg className="transform -rotate-90 w-16 h-16">
                                       <circle cx="32" cy="32" r="28" stroke="#e5e7eb" strokeWidth="6" fill="none" />
                                       <circle 
                                           cx="32" 
                                           cy="32" 
                                           r="28" 
                                           stroke={skinColor.primary}
                                           strokeWidth="6" 
                                           fill="none"
                                           strokeDasharray={`${(confidence || 0) * 1.76} 176`}
                                           strokeLinecap="round"
                                       />
                                   </svg>
                                   <div className="absolute inset-0 flex items-center justify-center">
                                       <span className="text-xs font-black" style={{ color: skinColor.primary }}>{Math.round(confidence || 0)}%</span>
                                   </div>
                               </div>
                               <div className="text-left">
                                    <h4 className="font-bold text-gray-800 text-sm">AI Confidence</h4>
                                    <p className="text-xs text-gray-500 leading-tight mt-0.5">Accuracy of analysis based on provided image</p>
                               </div>
                           </div>
                           
                       </div>
                   </div>
               </div>
           </div>

           {/* Content Below Hero */}
           <div className="container mt-28 px-6">
               <div className="grid grid-cols-3 gap-3 mb-8">
                    <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 text-center flex flex-col items-center justify-center aspect-square">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-500 flex items-center justify-center mb-2">💧</div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Hydration</p>
                        <p className="font-bold text-gray-800 text-sm">Good</p>
                    </div>
                    <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 text-center flex flex-col items-center justify-center aspect-square">
                        <div className="w-8 h-8 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center mb-2">✨</div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Pores</p>
                        <p className="font-bold text-gray-800 text-sm">Visible</p>
                    </div>
                    <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 text-center flex flex-col items-center justify-center aspect-square">
                        <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-500 flex items-center justify-center mb-2">🌿</div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Texture</p>
                        <p className="font-bold text-gray-800 text-sm">Smooth</p>
                    </div>
               </div>

               <div className="flex items-center justify-between mb-4 px-1">
                    <h3 className="font-bold text-lg text-gray-800">Tailored Routine</h3>
                    <button className="text-primary-color text-sm font-semibold">See all</button>
               </div>

               {/* Recommendations */}
               <ProductCarousel products={recommendations} />

               {/* Action Buttons */}
               <div className="mt-8 gap-3 flex flex-col pb-8">
                   <button onClick={handleSendToChat} className="btn-primary w-full shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2 group">
                       <span>Save My Routine</span>
                       <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                   </button>
                   <p className="text-xs text-center text-gray-400 mt-2">
                       *Results are AI-generated and for reference only.
                   </p>
               </div>
           </div>
        </div>
      );
  };

  return (
    <div className="min-h-screen">
      {page === 'welcome' && renderWelcome()}
      {page === 'camera' && (
        <CameraCapture 
            onCapture={handleCapture}
            onCancel={() => setPage('welcome')}
        />
      )}
      {page === 'analyzing' && <AnalyzingView imageSrc={previewUrl} />}
      {page === 'result' && renderResult()}
    </div>
  );
}

export default App;

