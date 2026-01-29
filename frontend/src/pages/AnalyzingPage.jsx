import React from "react";
import { useSkinAnalysis } from "@features/skin-analysis/context/SkinAnalysisContext";
import AnalyzingView from "@/components/AnalyzingView";

const AnalyzingPage = () => {
  const { previewUrl } = useSkinAnalysis();

  return <AnalyzingView imageSrc={previewUrl} />;
};

export default AnalyzingPage;
