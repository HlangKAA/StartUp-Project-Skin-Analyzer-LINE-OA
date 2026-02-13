import React from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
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

    // Minimum delay so AnalyzingPage shows ~35-45% progress before any error
    const minimumDelay = new Promise((resolve) => setTimeout(resolve, 3000));

    try {
      const userId = lineProfile ? lineProfile.userId : "anonymous";
      await performAnalysis(file, userId);
      navigate("/result");
    } catch {
      // Wait for minimum delay before showing error (so progress reaches ~35-45%)
      await minimumDelay;

      navigate("/camera");
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        html: "กรุณาถ่ายรูปใบหน้าตรงชัดๆ<br>แล้วลองใหม่อีกครั้งนะคะ 📸",
        confirmButtonText: "ลองใหม่",
        confirmButtonColor: "#F48FB1",
      });
    }
  };

  const onCancel = () => {
    navigate("/");
  };

  return <CameraCapture onCapture={onCapture} onCancel={onCancel} />;
};

export default CameraPage;
