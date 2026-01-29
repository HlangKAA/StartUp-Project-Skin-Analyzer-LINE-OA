# Frontend Refactoring Implementation Plan

This document outlines the comprehensive refactoring plan for the Skin Analyzer LINE OA frontend application, transforming from a monolithic architecture to a scalable feature-based structure.

---

## Current State Analysis

### Issues Identified

| Issue                                   | Location                            | Severity  |
| --------------------------------------- | ----------------------------------- | --------- |
| Monolithic component (343 lines)        | `App.jsx`                           | 🔴 High   |
| Manual page routing via `useState`      | `App.jsx:12`                        | 🔴 High   |
| Hardcoded LIFF_ID                       | `App.jsx:9`                         | 🟡 Medium |
| Mixed concerns (LIFF, routing, UI, API) | `App.jsx`                           | 🔴 High   |
| Embedded page components as functions   | `renderWelcome()`, `renderResult()` | 🔴 High   |
| No centralized state management         | Throughout                          | 🟡 Medium |

### Current Directory Structure

```text
frontend/src/
├── App.css
├── App.jsx          ← 343 lines, contains EVERYTHING
├── api.js           ← API calls (good separation)
├── components/
│   ├── AnalyzingView.jsx
│   ├── CameraCapture.jsx
│   └── ProductCarousel.jsx
├── index.css
└── main.jsx
```

---

## Target Architecture

```text
frontend/src/
├── app/
│   ├── App.jsx              # [NEW] Root with providers only
│   └── routes.jsx           # [NEW] React Router config
├── context/
│   └── LiffContext.jsx      # [NEW] LIFF state management
├── features/
│   └── skin-analysis/
│       ├── api/
│       │   └── analyzeSkin.js    # [MOVE] from src/api.js
│       ├── components/
│       │   ├── AnalyzingView.jsx # [MOVE]
│       │   ├── CameraCapture.jsx # [MOVE]
│       │   └── ProductCarousel.jsx # [MOVE]
│       ├── hooks/
│       │   └── useSkinAnalysis.js # [NEW] Analysis logic hook
│       └── pages/
│           ├── WelcomePage.jsx    # [NEW] Extract from App.jsx
│           ├── CameraPage.jsx     # [NEW] Extract from App.jsx
│           └── ResultPage.jsx     # [NEW] Extract from App.jsx
├── utils/
│   └── skinTypeColors.js    # [NEW] Extract getSkinTypeColor()
├── main.jsx                 # [MODIFY] Update entry point
└── index.css
```

---

## Proposed Changes

### Phase 1: Infrastructure Setup

---

#### [NEW] `.env` Environment File

Create environment configuration for LIFF_ID.

```env
VITE_LIFF_ID=2008929241-MSyeJZR5
```

---

#### [MODIFY] [vite.config.js](file:///d:/StartUp-Project-Skin-Analyzer-LINE-OA/frontend/vite.config.js)

Add path aliases for cleaner imports.

```javascript
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@features": path.resolve(__dirname, "./src/features"),
      "@context": path.resolve(__dirname, "./src/context"),
    },
  },
  // ... existing config
});
```

---

### Phase 2: Context & Providers

---

#### [NEW] [LiffContext.jsx](file:///d:/StartUp-Project-Skin-Analyzer-LINE-OA/frontend/src/context/LiffContext.jsx)

Extract LIFF initialization logic from `App.jsx` (lines 19-41).

**Responsibilities:**

- Initialize LIFF SDK
- Manage login state
- Provide user profile globally
- Handle mock profile for development

```jsx
// Key exports:
export const LiffProvider = ({ children }) => { ... }
export const useLiff = () => useContext(LiffContext)
```

---

### Phase 3: Feature Module - Skin Analysis

---

#### [NEW] [useSkinAnalysis.js](file:///d:/StartUp-Project-Skin-Analyzer-LINE-OA/frontend/src/features/skin-analysis/hooks/useSkinAnalysis.js)

Extract analysis logic from `App.jsx` (lines 47-74).

**Responsibilities:**

- `imageFile`, `previewUrl`, `analysisResult` state
- `handleCapture()` function
- `performAnalysis()` with minimum delay logic
- Error handling

---

#### [NEW] [skinTypeColors.js](file:///d:/StartUp-Project-Skin-Analyzer-LINE-OA/frontend/src/utils/skinTypeColors.js)

Extract from `App.jsx` (lines 124-132).

```javascript
export const getSkinTypeColor = (type) => {
  const lowerType = type.toLowerCase();
  if (lowerType.includes("dry"))
    return { primary: "#3b82f6", light: "#dbeafe", emoji: "💧" };
  if (lowerType.includes("oily"))
    return { primary: "#f59e0b", light: "#fef3c7", emoji: "✨" };
  return { primary: "#10b981", light: "#d1fae5", emoji: "🌿" };
};
```

---

#### [MOVE] [analyzeSkin.js](file:///d:/StartUp-Project-Skin-Analyzer-LINE-OA/frontend/src/features/skin-analysis/api/analyzeSkin.js)

Move from `src/api.js` to feature folder. Same content, new location.

---

#### [MOVE] Components to Feature Folder

| Source                               | Destination                                                 |
| ------------------------------------ | ----------------------------------------------------------- |
| `src/components/CameraCapture.jsx`   | `src/features/skin-analysis/components/CameraCapture.jsx`   |
| `src/components/AnalyzingView.jsx`   | `src/features/skin-analysis/components/AnalyzingView.jsx`   |
| `src/components/ProductCarousel.jsx` | `src/features/skin-analysis/components/ProductCarousel.jsx` |

---

### Phase 4: Page Extraction

---

#### [NEW] [WelcomePage.jsx](file:///d:/StartUp-Project-Skin-Analyzer-LINE-OA/frontend/src/features/skin-analysis/pages/WelcomePage.jsx)

Extract from `App.jsx` `renderWelcome()` (lines 76-97).

```jsx
import { useNavigate } from "react-router-dom";
import { Camera } from "lucide-react";

const WelcomePage = () => {
  const navigate = useNavigate();

  const handleStart = () => navigate("/camera");

  return (
    <div className="container justify-center items-center text-center fade-in px-6">
      {/* Welcome UI content */}
    </div>
  );
};
```

---

#### [NEW] [CameraPage.jsx](file:///d:/StartUp-Project-Skin-Analyzer-LINE-OA/frontend/src/features/skin-analysis/pages/CameraPage.jsx)

Wrapper page for `CameraCapture` component with navigation.

```jsx
import { useNavigate } from "react-router-dom";
import { useSkinAnalysis } from "../hooks/useSkinAnalysis";
import CameraCapture from "../components/CameraCapture";

const CameraPage = () => {
  const navigate = useNavigate();
  const { handleCapture } = useSkinAnalysis();

  const onCapture = async (file) => {
    await handleCapture(file);
    navigate("/analyzing");
  };

  return <CameraCapture onCapture={onCapture} onCancel={() => navigate("/")} />;
};
```

---

#### [NEW] [ResultPage.jsx](file:///d:/StartUp-Project-Skin-Analyzer-LINE-OA/frontend/src/features/skin-analysis/pages/ResultPage.jsx)

Extract from `App.jsx` `renderResult()` (lines 120-325). **This is the largest extraction (~200 lines).**

**Dependencies:**

- `useLiff()` for profile
- `useSkinAnalysis()` for results
- `getSkinTypeColor()` utility
- `ProductCarousel` component

---

### Phase 5: Routing Setup

---

#### [NEW] [routes.jsx](file:///d:/StartUp-Project-Skin-Analyzer-LINE-OA/frontend/src/app/routes.jsx)

Define application routes using React Router v7.

```jsx
import { createBrowserRouter } from "react-router-dom";
import WelcomePage from "@features/skin-analysis/pages/WelcomePage";
import CameraPage from "@features/skin-analysis/pages/CameraPage";
import ResultPage from "@features/skin-analysis/pages/ResultPage";

export const router = createBrowserRouter([
  { path: "/", element: <WelcomePage /> },
  { path: "/camera", element: <CameraPage /> },
  { path: "/analyzing", element: <AnalyzingPage /> },
  { path: "/result", element: <ResultPage /> },
]);
```

---

#### [NEW] [App.jsx](file:///d:/StartUp-Project-Skin-Analyzer-LINE-OA/frontend/src/app/App.jsx)

Replace current 343-line `App.jsx` with minimal provider wrapper (~20 lines).

```jsx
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
```

---

#### [MODIFY] [main.jsx](file:///d:/StartUp-Project-Skin-Analyzer-LINE-OA/frontend/src/main.jsx)

Update import path for new App location.

```jsx
import App from "./app/App";
```

---

#### [DELETE] [src/App.jsx](file:///d:/StartUp-Project-Skin-Analyzer-LINE-OA/frontend/src/App.jsx)

Remove after migration complete.

---

#### [DELETE] [src/api.js](file:///d:/StartUp-Project-Skin-Analyzer-LINE-OA/frontend/src/api.js)

Remove after moving to feature folder.

---

## Implementation Order

> [!IMPORTANT]
> Follow this exact order to maintain a working application throughout refactoring.

| Step | Task                            | Files Created/Modified            |
| ---- | ------------------------------- | --------------------------------- |
| 1    | Create `.env` file              | `.env`                            |
| 2    | Add path aliases                | `vite.config.js`                  |
| 3    | Create folder structure         | All new directories               |
| 4    | Create `LiffContext`            | `context/LiffContext.jsx`         |
| 5    | Create `skinTypeColors` utility | `utils/skinTypeColors.js`         |
| 6    | Create `useSkinAnalysis` hook   | `features/skin-analysis/hooks/`   |
| 7    | Create `SkinAnalysisContext`    | `features/skin-analysis/context/` |
| 8    | Move components                 | 3 component files                 |
| 9    | Move API                        | `features/skin-analysis/api/`     |
| 10   | Create page components          | 4 page files                      |
| 11   | Create routes                   | `app/routes.jsx`                  |
| 12   | Create new App.jsx              | `app/App.jsx`                     |
| 13   | Update main.jsx                 | `main.jsx`                        |
| 14   | Delete old files                | `src/App.jsx`, `src/api.js`       |
| 15   | Test & verify                   | All routes                        |

---

## Verification Plan

### Automated Tests

> [!NOTE]
> No existing test files were found in the project. Consider adding tests after refactoring.

Run lint to verify no import errors after refactoring:

```bash
cd frontend
npm run lint
```

Run build to ensure production bundle compiles:

```bash
cd frontend
npm run build
```

### Manual Verification

1. **Start Dev Server**

   ```bash
   cd frontend
   npm run dev
   ```

2. **Verify Routes** (open in browser)
   - `http://localhost:5173/` → Should load Welcome page with "Lumina" branding
   - Click "Begin Your Journey" → Should navigate to `/camera`
   - Press back → Should return to Welcome page

3. **Verify Camera Flow**
   - On `/camera` → Camera should activate with face overlay
   - Take photo → Should navigate to analyzing view
   - Wait 4 seconds → Should show results page

4. **Verify LIFF Integration** (if LIFF environment available)
   - Profile should display in result page header
   - "Save My Routine" should work when in LINE app

---

## Risk Assessment

| Risk                            | Mitigation                                 |
| ------------------------------- | ------------------------------------------ |
| Breaking existing functionality | Incremental migration, test each step      |
| Import path errors              | Use path aliases, run lint after each move |
| State sharing issues            | Use React Context for shared state         |
| LIFF initialization timing      | Wrap routes in LiffProvider                |

---

## Post-Refactoring Benefits

- ✅ **Scalability**: Easy to add new features as separate modules
- ✅ **Maintainability**: Each file has single responsibility
- ✅ **Testability**: Isolated hooks and utilities are easier to test
- ✅ **Developer Experience**: Clear file structure, intuitive navigation
- ✅ **Performance**: Potential for route-based code splitting later
