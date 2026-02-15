# Frontend Architecture

> Skin Analyzer LINE OA - React/Vite Frontend

## Overview

The frontend is a **React 19** LIFF (LINE Front-end Framework) application that provides:

- **Skin analysis** via camera capture and AI classification
- **LINE integration** for user authentication and result sharing
- **E-commerce features** (Shop, Product Details) with AI matching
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
│   ├── Layout.jsx            # Main layout wrapper with BottomNav
│   └── ProductCarousel.jsx   # Product recommendation slider
├── context/
│   ├── LiffContext.jsx       # LINE LIFF provider
│   ├── LanguageContext.jsx   # i18n provider (TH/EN)
│   └── FavoritesContext.jsx  # Favorites management (API sync)
├── features/
│   └── skin-analysis/
│       └── context/SkinAnalysisContext.jsx
├── pages/
│   ├── WelcomePage.jsx       # Landing page
│   ├── CameraPage.jsx        # Camera capture
│   ├── AnalyzingPage.jsx     # Loading state
│   ├── ResultPage.jsx        # Analysis results
│   ├── ShopPage.jsx          # Product catalog with AI Match
│   ├── ProductDetailPage.jsx # Product details
│   ├── ProfilePage.jsx       # User history/profile
│   ├── HistoryPage.jsx       # Detailed analysis history
│   ├── LoadingPage.jsx       # Global loading state
│   ├── AboutPage.jsx         # App info
│   └── FeedbackPage.jsx      # User feedback collection (fullscreen)
├── services/
│   └── api.js                # Axios API client
└── utils/
    ├── skinTypeColors.js     # Color mapping for skin types
    └── flex_templates.js     # LINE Flex Message templates
```

---

## Current Page Structure

| Route           | Page                  | Purpose                                             |
| --------------- | --------------------- | --------------------------------------------------- |
| `/`             | **WelcomePage**       | Landing with branding, quick actions, feature cards |
| `/camera`       | **CameraPage**        | Capture photo for analysis                          |
| `/analyzing`    | **AnalyzingPage**     | Animated loading screen                             |
| `/result`       | **ResultPage**        | Analysis result with recommended products           |
| `/shop`         | **ShopPage**          | Browse products, filter by category/skin type       |
| `/product/:id`  | **ProductDetailPage** | Detailed product info, buy links (Shopee/Lazada)    |
| `/profile`      | **ProfilePage**       | User info and past analysis history                 |
| `/history`      | **HistoryPage**       | View full list of past analysis results             |
| `/loading`      | **LoadingPage**       | Global loading/transition state                     |
| `/about`        | **AboutPage**         | App info, how it works                              |
| `/feedback`     | **FeedbackPage**      | Feedback collection (fullscreen, no bottom nav)     |

---

## Page Designs

### ShopPage (`/shop`)

- **AI Personal Match**: Toggles recommendations based on user's skin type.
- **Search & Filter**: Search by name, filter by category (Cleanser, Serum, etc.).
- **Product Grid**: Displays products with price, brand, and "Match Score" badge.

### ProductDetailPage (`/product/:id`)

- **Product Info**: Large image, brand, price, description.
- **Match Score**: Shows how well the product fits the user's skin type (e.g., "95% Match - EXCELLENT").
- **Favorite Toggle**: Heart icon to save/unsave product to favorites.
- **External Links**: Direct buttons to Shopee/Lazada.

### Layout.jsx

- Wraps all pages.
- **Header**: Dynamic title, back button.
- **BottomNav**: Fixed navigation (Shop, Camera, Favorites, Profile).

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
│ WelcomePage │
└──────┬──────┘
       │
       ▼
┌─────────────┐     ┌─────────────┐
│  Camera     │────▶│ Analyzing   │
└──────┬──────┘     └──────┬──────┘
       │                   │
       │                   ▼
       │            ┌─────────────┐
       └───────────▶│   Result    │
                    └──────┬──────┘
                           │
                           ▼
┌─────────────┐     ┌─────────────┐
│   Shop      │◀────│   Profile   │────▶│   History   │
└─────────────┘     └─────────────┘     └─────────────┘
```

---

## Environment Variables

| Variable       | Description              |
| -------------- | ------------------------ |
| `VITE_LIFF_ID` | LINE LIFF application ID |
| `VITE_API_URL` | Backend API base URL (`VITE_API_BASE_URL` in code) |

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

1. Add pagination to ShopPage if product list grows large.
2. Enhance "AboutPage" with more visual guides.
