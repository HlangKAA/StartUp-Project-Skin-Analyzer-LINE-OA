import { createBrowserRouter } from "react-router-dom";
import WelcomePage from "@features/skin-analysis/pages/WelcomePage";
import CameraPage from "@features/skin-analysis/pages/CameraPage";
import AnalyzingPage from "@features/skin-analysis/pages/AnalyzingPage";
import ResultPage from "@features/skin-analysis/pages/ResultPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <WelcomePage />,
  },
  {
    path: "/camera",
    element: <CameraPage />,
  },
  {
    path: "/analyzing",
    element: <AnalyzingPage />,
  },
  {
    path: "/result",
    element: <ResultPage />,
  },
]);
