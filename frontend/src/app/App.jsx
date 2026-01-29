import { RouterProvider } from "react-router-dom";
import { LiffProvider } from "@context/LiffContext";
import { SkinAnalysisProvider } from "@features/skin-analysis/context/SkinAnalysisContext";
import { router } from "./routes";

function App() {
  return (
    <LiffProvider>
      <SkinAnalysisProvider>
        <RouterProvider router={router} />
      </SkinAnalysisProvider>
    </LiffProvider>
  );
}

export default App;
