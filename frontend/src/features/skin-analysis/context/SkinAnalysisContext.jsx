import React, { createContext, useContext, useState } from "react";
import { analyzeSkin } from "@services/api";

const SkinAnalysisContext = createContext(null);

export const SkinAnalysisProvider = ({ children }) => {
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState(null);

  const handleCapture = (file) => {
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const performAnalysis = async (file, userId) => {
    setIsAnalyzing(true);
    setAnalysisError(null);

    // Artificial delay to show the analyzing animation
    const analysisPromise = analyzeSkin(file, userId);

    // Ensure animation plays for at least 4 seconds
    const minimumDelay = new Promise((resolve) => setTimeout(resolve, 4000));

    try {
      const [result] = await Promise.all([analysisPromise, minimumDelay]);
      setAnalysisResult(result);
      setIsAnalyzing(false);
      return result;
    } catch (err) {
      console.error("Analysis Failed", err);
      // Attach backend error detail for the caller to inspect
      if (err.response && err.response.data && err.response.data.detail) {
        err.errorDetail = err.response.data.detail;
      }
      setAnalysisError(err);
      setIsAnalyzing(false);
      throw err;
    }
  };

  const reset = () => {
    setImageFile(null);
    setPreviewUrl(null);
    setAnalysisResult(null);
    setAnalysisError(null);
    setIsAnalyzing(false);
  };

  const value = {
    imageFile,
    previewUrl,
    analysisResult,
    isAnalyzing,
    analysisError,
    handleCapture,
    performAnalysis,
    reset,
  };

  return (
    <SkinAnalysisContext.Provider value={value}>
      {children}
    </SkinAnalysisContext.Provider>
  );
};

export const useSkinAnalysis = () => {
  const context = useContext(SkinAnalysisContext);
  if (!context) {
    throw new Error(
      "useSkinAnalysis must be used within a SkinAnalysisProvider",
    );
  }
  return context;
};

export default SkinAnalysisContext;
