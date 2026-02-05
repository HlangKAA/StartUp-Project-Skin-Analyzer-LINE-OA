import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LiffProvider } from "@context/LiffContext";
import { SkinAnalysisProvider } from "@features/skin-analysis/context/SkinAnalysisContext";
import WelcomePage from "@pages/WelcomePage";
import CameraPage from "@pages/CameraPage";
import AnalyzingPage from "@pages/AnalyzingPage";
import ResultPage from "@pages/ResultPage";

import { LanguageProvider } from "@context/LanguageContext";

function App() {
  return (
    <LiffProvider>
      <SkinAnalysisProvider>
        <LanguageProvider>
          <BrowserRouter>
            <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/camera" element={<CameraPage />} />
            <Route path="/analyzing" element={<AnalyzingPage />} />
            <Route path="/result" element={<ResultPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </LanguageProvider>
      </SkinAnalysisProvider>
    </LiffProvider>
  );
}

export default App;
