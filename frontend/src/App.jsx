import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LiffProvider } from "@context/LiffContext";
import { SkinAnalysisProvider } from "@features/skin-analysis/context/SkinAnalysisContext";
import { LanguageProvider } from "@context/LanguageContext";
import { FavoritesProvider } from "@context/FavoritesContext";

// Layout
import Layout from "@components/Layout";

// Pages
import LoadingPage from "@pages/LoadingPage"; // New import
import WelcomePage from "@pages/WelcomePage";
import CameraPage from "@pages/CameraPage";
import AnalyzingPage from "@pages/AnalyzingPage";
import ResultPage from "@pages/ResultPage";
import ProfilePage from "@pages/ProfilePage";
import AboutPage from "@pages/AboutPage";
import ShopPage from "@pages/ShopPage";
import ProductDetailPage from "@pages/ProductDetailPage";
import HistoryPage from "@pages/HistoryPage"; // New import
import FeedbackPage from "@pages/FeedbackPage";

function App() {
  return (
    <LiffProvider>
      <SkinAnalysisProvider>
        <LanguageProvider>
          <FavoritesProvider>
            <BrowserRouter>
              <Layout>
                <Routes>
                  <Route path="/" element={<LoadingPage />} />
                  <Route path="/welcome" element={<WelcomePage />} />
                  <Route path="/camera" element={<CameraPage />} />
                  <Route path="/analyzing" element={<AnalyzingPage />} />
                  <Route path="/result" element={<ResultPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/history" element={<HistoryPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/product/:id" element={<ProductDetailPage />} />
                  <Route path="/feedback" element={<FeedbackPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
            </BrowserRouter>
          </FavoritesProvider>
        </LanguageProvider>
      </SkinAnalysisProvider>
    </LiffProvider>
  );
}

export default App;
