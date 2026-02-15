---
title: Lumina Backend
emoji: 🌸
colorFrom: pink
colorTo: purple
sdk: docker
app_port: 7860
pinned: false
---

# 🌸 Lumina - Skin Analyzer LINE OA

A comprehensive AI-powered skin analysis platform integrated with LINE Official Account. Analyze your skin type with deep learning, get personalized product recommendations, and chat with an AI skincare advisor.

## 🚀 Features

- **AI Skin Analysis**: Classify Dry, Normal, or Oily skin types using ResNet50
- **Face Detection**: OpenCV Haar Cascade pre-check (requires exactly 1 face)
- **LINE Integration**: Full LINE Bot with Flex Messages + LIFF Web App
- **AI Chatbot**: Google Gemini-powered skincare advisor
- **Product Recommendations**: Smart matching based on skin analysis results
- **SweetAlert2 UI**: Premium popup notifications throughout the app
- **Multi-Database**: Supports MySQL, PostgreSQL (Supabase), and SQLite
- **Favorites System**: Save favorite products (Database backed)

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Python, FastAPI, Uvicorn |
| **AI/ML** | PyTorch, ResNet50, OpenCV |
| **Frontend** | React 19, Vite, Tailwind CSS 4 |
| **Database** | SQLAlchemy (MySQL / PostgreSQL / SQLite) |
| **LINE** | line-bot-sdk, @line/liff |
| **AI Chat** | Google Gemini (google-generativeai) |
| **Alerts** | SweetAlert2 |
| **Tunnel** | pyngrok (ngrok) |

## 📋 Prerequisites

1. **Python 3.8+** installed
2. **Node.js 16+** installed
3. **MySQL** running locally (or Supabase PostgreSQL)
4. **LINE Developer Account** (Channel Secret & Access Token)
5. **Google Gemini API Key**

---

## ⚙️ Setup

### 1. Clone & Configure

```bash
git clone https://github.com/HlangKAA/StartUp-Project-Skin-Analyzer-LINE-OA.git
cd StartUp-Project-Skin-Analyzer-LINE-OA
```

Copy and edit your environment variables:
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your credentials
```

### 2. Install Dependencies

**Backend:**
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt
```

**Frontend:**
```bash
cd frontend
npm install
```

### 3. Seed Product Data

```bash
cd backend
python -m src.seed_products
```

### 4. Run Everything!

Double-click **`start_dev.bat`** in the root folder.
- Opens 3 windows: Backend, Frontend, and ngrok Tunnel
- Copy the **ngrok URL** from the tunnel window
- Update your **LINE Webhook URL** to: `https://xxxx.ngrok-free.app/callback`

---

## 📂 Project Structure

```
.
├── start_dev.bat           # One-click startup script
├── backend/
│   ├── .env.example        # Environment variables template
│   ├── requirements.txt    # Python dependencies
│   ├── run_tunnel.py       # ngrok tunnel helper
│   ├── models/
│   │   ├── best_skin_model.pth   # ResNet50 weights (~90MB, Git LFS)
│   │   └── label_maps.pkl        # Class label mappings
│   └── src/
│       ├── main.py              # FastAPI app & API endpoints
│       ├── database.py          # Database connection (MySQL/PostgreSQL/SQLite)
│       ├── models.py            # SQLAlchemy ORM models
│       ├── skin_classifier.py   # ResNet50 skin type classifier
│       ├── face_detector.py     # OpenCV face detection pre-check
│       ├── line_handlers.py     # LINE webhook & Flex Message logic
│       ├── ai_chat.py           # Gemini AI chatbot
│       ├── recommender.py       # Product recommendation engine
│       └── seed_products.py     # Seed products from CSV
├── frontend/
│   ├── src/
│   │   ├── pages/               # All page components
│   │   ├── components/          # Reusable UI components
│   │   ├── context/             # LIFF & Language providers
│   │   ├── features/            # Skin analysis context
│   │   └── services/api.js      # Axios API client
│   └── public/                  # Static assets & images
└── docs/                        # Project documentation
    ├── BACKEND_STRUCTURE.md
    ├── FRONTEND_ARCHITECTURE.md
    ├── LINE_CONFIG_GUIDE.md
    └── DESIGNS.md
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Health check |
| `POST` | `/callback` | LINE webhook receiver |
| `POST` | `/api/analyze` | Analyze skin (with face detection) |
| `GET` | `/api/history/{id}` | User's analysis history |
| `GET` | `/api/products` | Product catalog |
| `GET` | `/api/products/{id}` | Product details |
| `GET` | `/api/user/{id}` | User profile |
| `PUT` | `/api/user/{id}` | Update user profile |
| `GET` | `/api/favorites/{id}` | Get User Favorites |
| `POST` | `/api/favorites` | Add Favorite |
| `DELETE` | `/api/favorites/{uid}/{pid}` | Remove Favorite |

## 🔐 Environment Variables

| Variable | Description |
|----------|-------------|
| `CHANNEL_SECRET` | LINE Messaging API channel secret |
| `CHANNEL_ACCESS_TOKEN` | LINE Messaging API access token |
| `GEMINI_API_KEY` | Google Gemini API key |
| `DATABASE_URL` | Database connection string |

## ⚠️ Troubleshooting

- **Port 8000 already in use**: Close other terminal windows running python/uvicorn.
- **ngrok ERR_NGROK_108**: A zombie ngrok session exists. Run `taskkill /f /im ngrok.exe` then try again.
- **Model not found**: Ensure `backend/models/best_skin_model.pth` exists. Large files are managed via Git LFS.
- **Face detection too strict**: Adjust `minNeighbors` in `face_detector.py` (lower = more lenient).

## 📖 Documentation

See the [`docs/`](docs/) folder for detailed architecture guides:
- [Backend Structure](docs/BACKEND_STRUCTURE.md)
- [Frontend Architecture](docs/FRONTEND_ARCHITECTURE.md)
- [LINE Configuration Guide](docs/LINE_CONFIG_GUIDE.md)
