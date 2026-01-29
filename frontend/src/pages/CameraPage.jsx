import React from "react";
import { useNavigate } from "react-router-dom";
import { useLiff } from "@context/LiffContext";
import { useSkinAnalysis } from "@features/skin-analysis/context/SkinAnalysisContext";
import CameraCapture from "@/components/CameraCapture";

const CameraPage = () => {
  const navigate = useNavigate();
  const { lineProfile } = useLiff();
  const { handleCapture, performAnalysis } = useSkinAnalysis();

  const onCapture = async (file) => {
    handleCapture(file);
    navigate("/analyzing");

    try {
      const userId = lineProfile ? lineProfile.userId : "anonymous";
      await performAnalysis(file, userId);
      navigate("/result");
    } catch {
      alert("Analysis failed. Please try again.");
      navigate("/camera");
    }
  };

  const onCancel = () => {
    navigate("/");
  };

  return <CameraCapture onCapture={onCapture} onCancel={onCancel} />;
};

export default CameraPage;
