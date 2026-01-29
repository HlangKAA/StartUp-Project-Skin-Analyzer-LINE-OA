import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LiffProvider } from "@context/LiffContext";
import { SkinAnalysisProvider } from "@features/skin-analysis/context/SkinAnalysisContext";
import WelcomePage from "@pages/WelcomePage";
import CameraPage from "@pages/CameraPage";
import AnalyzingPage from "@pages/AnalyzingPage";
import ResultPage from "@pages/ResultPage";

function App() {
  return (
    <LiffProvider>
      <SkinAnalysisProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/camera" element={<CameraPage />} />
            <Route path="/analyzing" element={<AnalyzingPage />} />
            <Route path="/result" element={<ResultPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </SkinAnalysisProvider>
    </LiffProvider>
  );
}

export default App;
