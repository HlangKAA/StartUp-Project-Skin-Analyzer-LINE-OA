<div align="center">

# 🤖 Lumina AI Skin Expert

**AI-powered skin analysis platform integrated with LINE Official Account**

Analyze your skin type with deep learning, get personalized product recommendations, and chat with an AI skincare advisor — all through LINE!

[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![LINE](https://img.shields.io/badge/LINE-00C300?style=for-the-badge&logo=line&logoColor=white)](https://developers.line.biz/)

</div>

---

## 📋 Overview

**Lumina** is an AI-powered skin analysis service delivered via **LINE Official Account** using **LIFF** (LINE Front-end Framework) web view. Users can take a selfie through LINE, receive real-time skin condition assessments powered by deep learning, and get personalized skincare product recommendations.

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🧠 **AI Skin Analysis** | Classify Dry, Normal, or Oily skin types using ResNet50 |
| 👤 **Face Detection** | OpenCV Haar Cascade pre-check (requires exactly 1 face) |
| 💬 **LINE Integration** | Full LINE Bot with Flex Messages + LIFF Web App |
| 🤖 **AI Chatbot** | Google Gemini-powered skincare advisor |
| 🛍️ **Product Recommendations** | Smart matching based on skin analysis results |
| ⭐ **Favorites System** | Save favorite products (database-backed) |
| 📊 **Analysis History** | Track skin analysis results over time |
| 🌐 **Multi-language** | Language context support |
| 🎨 **Premium UI** | SweetAlert2 popup notifications throughout the app |

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Python, FastAPI, Uvicorn |
| **AI/ML** | PyTorch, ResNet50, OpenCV |
| **Frontend** | React 19, Vite, Tailwind CSS 4 |
| **Database** | SQLAlchemy (MySQL / PostgreSQL / SQLite) |
| **LINE** | line-bot-sdk, @line/liff |
| **AI Chat** | Google Gemini (google-generativeai) |
| **Alerts** | SweetAlert2 |
| **Deployment** | Docker, Hugging Face Spaces |
| **Tunnel** | pyngrok (ngrok) |

## 📂 Project Structure

```
StartUp-Project-Skin-Analyzer-LINE-OA/
├── backend/
│   ├── models/
│   │   ├── best_skin_model.pth        # ResNet50 weights (Git LFS)
│   │   └── label_maps.pkl             # Class label mappings
│   ├── src/
│   │   ├── main.py                    # FastAPI app & API endpoints
│   │   ├── database.py                # DB connection (MySQL/PostgreSQL/SQLite)
│   │   ├── models.py                  # SQLAlchemy ORM models
│   │   ├── skin_classifier.py         # ResNet50 skin type classifier
│   │   ├── face_detector.py           # OpenCV face detection
│   │   ├── line_handlers.py           # LINE webhook & Flex Messages
│   │   ├── ai_chat.py                 # Gemini AI chatbot
│   │   ├── recommender.py             # Product recommendation engine
│   │   └── seed_products.py           # Seed products from CSV
│   ├── static/                        # Product images & assets
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/                     # Page components
│   │   ├── components/                # Reusable UI components
│   │   ├── context/                   # LIFF, Language & Favorites providers
│   │   └── features/                  # Skin analysis context
│   └── package.json
├── docs/                              # Documentation
│   ├── BACKEND_STRUCTURE.md
│   ├── FRONTEND_ARCHITECTURE.md
│   ├── LINE_CONFIG_GUIDE.md
│   └── DEPLOYMENT.md
└── Dockerfile                         # Docker deployment
```

## 📋 Prerequisites

| Tool | Version |
|------|---------|
| **Python** | 3.8+ |
| **Node.js** | 16+ |
| **MySQL** or **PostgreSQL** | (or use SQLite for development) |
| **LINE Developer Account** | Channel Secret & Access Token |
| **Google Gemini API Key** | For AI chatbot features |

## 🚀 Getting Started

### 1. Clone & Configure
```bash
git clone https://github.com/HlangKAA/StartUp-Project-Skin-Analyzer-LINE-OA.git
cd StartUp-Project-Skin-Analyzer-LINE-OA
cp backend/.env.example backend/.env
# Edit backend/.env with your credentials
```

### 2. Install Dependencies

**Backend:**
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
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

### 4. Run the Application
```bash
# Backend
cd backend && uvicorn src.main:app --reload --port 8000

# Frontend (new terminal)
cd frontend && npm run dev
```

> **Tip:** For LINE webhook development, use ngrok to tunnel your local server.

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Health check |
| `POST` | `/callback` | LINE webhook receiver |
| `POST` | `/api/analyze` | Analyze skin (with face detection) |
| `GET` | `/api/history/{id}` | User's analysis history |
| `GET` | `/api/products` | Product catalog |
| `GET` | `/api/products/{id}` | Product details |
| `GET/PUT` | `/api/user/{id}` | User profile (get/update) |
| `GET/POST` | `/api/favorites` | Manage favorite products |
| `DELETE` | `/api/favorites/{uid}/{pid}` | Remove favorite |

## 🔐 Environment Variables

| Variable | Description |
|----------|-------------|
| `CHANNEL_SECRET` | LINE Messaging API channel secret |
| `CHANNEL_ACCESS_TOKEN` | LINE Messaging API access token |
| `GEMINI_API_KEY` | Google Gemini API key |
| `DATABASE_URL` | Database connection string |

## 📖 Documentation

See the [`docs/`](docs/) folder for detailed guides:
- [Backend Structure](docs/BACKEND_STRUCTURE.md)
- [Frontend Architecture](docs/FRONTEND_ARCHITECTURE.md)
- [LINE Configuration Guide](docs/LINE_CONFIG_GUIDE.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

## 📄 License

This project is for educational purposes.

---

<div align="center">

**Made with ❤️ by Lumina Team**

</div>
