# Frontend Architecture

> Skin Analyzer LINE OA - React/Vite Frontend

## Overview

The frontend is a **React 19** LIFF (LINE Front-end Framework) application that provides:

- **Skin analysis** via camera capture and AI classification
- **LINE integration** for user authentication and result sharing
- **Multi-language support** (Thai/English)
- **Product recommendations** based on skin type

---

## Technology Stack

| Category         | Technology         |
| ---------------- | ------------------ |
| Framework        | React 19 + Vite    |
| Styling          | Tailwind CSS 4     |
| Routing          | react-router-dom 7 |
| LINE Integration | @line/liff         |
| HTTP Client      | Axios              |
| Icons            | lucide-react       |
| Camera           | react-webcam       |
| Alerts           | SweetAlert2        |

---

## Current Directory Structure

```
frontend/src/
├── App.jsx               # Main app with routing
├── main.jsx              # Entry point
├── index.css             # Global styles + Tailwind
├── components/
│   ├── AnalyzingView.jsx     # Loading animation during API call
│   ├── CameraCapture.jsx     # Webcam capture component
│   └── ProductCarousel.jsx   # Product recommendation slider
├── context/
│   ├── LiffContext.jsx       # LINE LIFF provider
│   └── LanguageContext.jsx   # i18n provider (TH/EN)
├── features/
│   └── skin-analysis/
│       └── context/SkinAnalysisContext.jsx
├── pages/
│   ├── WelcomePage.jsx       # Landing page
│   ├── CameraPage.jsx        # Camera capture
│   ├── AnalyzingPage.jsx     # Loading state
│   └── ResultPage.jsx        # Analysis results
├── services/
│   └── api.js                # Axios API client
└── utils/
    ├── skinTypeColors.js     # Color mapping for skin types
    └── flex_templates.js     # LINE Flex Message templates
```

---

## Proposed Page Structure

| Route      | Page            | Purpose                                             |
| ---------- | --------------- | --------------------------------------------------- |
| `/`        | **HomePage**    | Landing with branding, quick actions, feature cards |
| `/profile` | **ProfilePage** | LINE user info, analysis history                    |
| `/analyze` | **AnalyzePage** | Camera → Analyzing → Result flow                    |
| `/about`   | **AboutPage**   | App info, how it works, disclaimer                  |

---

## Page Designs

### HomePage (`/`)

| Section       | Content                                          |
| ------------- | ------------------------------------------------ |
| Hero          | "Lumina" branding, welcome message               |
| Quick Actions | "Start Analysis" CTA button                      |
| Features      | 3 cards: AI Analysis, Product Recs, Chat Support |
| Style         | Pink gradient, glassmorphism cards               |

### ProfilePage (`/profile`)

| Section | Content                                 |
| ------- | --------------------------------------- |
| Header  | LINE profile picture + display name     |
| Stats   | Total analyses, member since date       |
| History | List from `/api/history/{line_user_id}` |
| Actions | "Analyze Again" button                  |

### AnalyzePage (`/analyze`)

| Step          | Component                           |
| ------------- | ----------------------------------- |
| 1. Capture    | `CameraCapture.jsx`                 |
| 2. Processing | `AnalyzingView.jsx`                 |
| 3. Result     | Result display with recommendations |

### AboutPage (`/about`)

| Section      | Content              |
| ------------ | -------------------- |
| App Info     | Version, description |
| How It Works | 3-step process       |
| Disclaimer   | AI accuracy notice   |

---

## Shared Components (New)

### Layout.jsx

- Wrapper component with consistent header/footer
- Contains the bottom navigation bar

### BottomNav.jsx

- Fixed bottom navigation with 4 icons
- Routes: Home, Analyze, Profile, About
- Highlights active route

---

## Design System

| Element       | Value                             |
| ------------- | --------------------------------- |
| Primary       | `#FF8FAB` → `#FB6F92` (gradient)  |
| Background    | `#FFE6EA` (soft pink)             |
| Cards         | `bg-white/80 backdrop-blur-xl`    |
| Border Radius | `rounded-2xl` to `rounded-[32px]` |
| Font          | Kanit (Google Fonts)              |
| Icons         | lucide-react, 20-24px             |

---

## User Flow

```
┌─────────────┐
│  HomePage   │
└──────┬──────┘
       │
       ▼
┌─────────────┐     ┌─────────────┐
│AnalyzePage  │────▶│  Camera     │
└──────┬──────┘     └──────┬──────┘
       │                   │
       │                   ▼
       │            ┌─────────────┐
       │            │ Analyzing...│
       │            └──────┬──────┘
       │                   │
       │                   ▼
       │            ┌─────────────┐
       └───────────▶│   Result    │
                    └──────┬──────┘
                           │
                           ▼
                    ┌─────────────┐
                    │ ProfilePage │ (History)
                    └─────────────┘
```

---

## Environment Variables

| Variable       | Description              |
| -------------- | ------------------------ |
| `VITE_LIFF_ID` | LINE LIFF application ID |
| `VITE_API_URL` | Backend API base URL     |

---

## Running the Frontend

```bash
# Install dependencies
cd frontend
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

---

## Next Steps

1. Create `Layout.jsx` and `BottomNav.jsx` components
2. Implement `HomePage.jsx` with hero and feature cards
3. Implement `ProfilePage.jsx` with history API integration
4. Refactor analyze flow into single `AnalyzePage.jsx`
5. Create `AboutPage.jsx` with app information
6. Update `App.jsx` with new routing structure
