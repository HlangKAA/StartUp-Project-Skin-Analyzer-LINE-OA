# Backend Structure

> Skin Analyzer LINE OA - Python/FastAPI Backend

## Overview

The backend is a **Python FastAPI** application that provides:

- **Skin type classification** using a ResNet50 deep learning model
- **LINE Bot integration** for webhook handling and messaging
- **AI chatbot** powered by Google Gemini for skincare advice
- **Product recommendations** based on skin analysis results

---

## Technology Stack

| Category         | Technology                    |
| ---------------- | ----------------------------- |
| Framework        | FastAPI + Uvicorn             |
| Database         | SQLAlchemy ORM (MySQL/SQLite) |
| ML Framework     | PyTorch + TorchVision         |
| LINE Integration | line-bot-sdk                  |
| AI Chat          | google-generativeai (Gemini)  |
| Image Processing | Pillow                        |

---

## Directory Structure

```
backend/
├── .env.example          # Environment variables template
├── requirements.txt      # Python dependencies
├── models/
│   ├── best_skin_model.pth   # Trained ResNet50 weights (~90MB)
│   └── label_maps.pkl        # Class label mappings
└── src/
    ├── main.py           # FastAPI app & endpoints
    ├── database.py       # Database connection setup
    ├── models.py         # SQLAlchemy ORM models
    ├── skin_classifier.py # ML skin type classifier
    ├── ai_chat.py        # Gemini AI chatbot
    └── recommender.py    # Product recommendation engine
```

---

## Core Modules

### `main.py` - Application Entry Point

- FastAPI application with CORS middleware
- LINE webhook handler (`/callback`)
- REST API endpoints for frontend integration
- Routes image messages through the classifier

### `database.py` - Database Configuration

- SQLAlchemy engine setup
- Supports MySQL (production) and SQLite (fallback)
- Session management with `get_db()` dependency

### `models.py` - ORM Models

| Model              | Fields                                                                            | Purpose                 |
| ------------------ | --------------------------------------------------------------------------------- | ----------------------- |
| **User**           | `id`, `line_user_id`, `created_at`                                                | Stores LINE users       |
| **AnalysisResult** | `id`, `user_id`, `skin_type`, `confidence_score`, `recommendations`, `created_at` | Stores analysis history |

### `skin_classifier.py` - ML Classifier

- **Architecture**: ResNet50 with custom 3-class output layer
- **Classes**: Dry, Normal, Oily
- **Input**: 224×224 RGB images (ImageNet normalization)
- **Output**: `{ skin_type: str, confidence: float }`

### `ai_chat.py` - Gemini Chatbot

- Persona: "Lumina" - Thai skincare expert
- Uses `gemini-flash-latest` model
- Handles text messages via LINE webhook
- Scope limited to skincare topics only

### `recommender.py` - Product Recommendations

- Rule-based product matching by skin type
- Returns product objects with: `id`, `name`, `brand`, `price`, `image_url`, `description`

---

## API Endpoints

| Method | Endpoint                      | Description                         |
| ------ | ----------------------------- | ----------------------------------- |
| `GET`  | `/`                           | Health check                        |
| `POST` | `/callback`                   | LINE webhook receiver               |
| `POST` | `/api/analyze`                | Analyze skin image (multipart form) |
| `GET`  | `/api/history/{line_user_id}` | Get user's analysis history         |

### POST `/api/analyze`

**Request (multipart/form-data):**

```
file: <image file>
line_user_id: <string>
```

**Response:**

```json
{
  "success": true,
  "skin_type": "Oily",
  "confidence": 85.42,
  "recommendations": [...],
  "result_id": 1
}
```

---

## Environment Variables

| Variable               | Description                       |
| ---------------------- | --------------------------------- |
| `CHANNEL_SECRET`       | LINE Messaging API channel secret |
| `CHANNEL_ACCESS_TOKEN` | LINE Messaging API access token   |
| `GEMINI_API_KEY`       | Google Gemini API key             |
| `DATABASE_URL`         | Database connection string        |

**Example `.env`:**

```env
CHANNEL_SECRET=your_channel_secret
CHANNEL_ACCESS_TOKEN=your_access_token
GEMINI_API_KEY=your_gemini_key
DATABASE_URL=mysql+mysqlconnector://user:pass@host:3306/dbname
```

---

## Running the Backend

```bash
# Install dependencies
pip install -r requirements.txt

# Run development server
cd backend
uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

---

## ML Model Details

| Property       | Value                                |
| -------------- | ------------------------------------ |
| Architecture   | ResNet50                             |
| Input Size     | 224 × 224 × 3                        |
| Output Classes | 3 (Dry, Normal, Oily)                |
| Weights File   | `models/best_skin_model.pth` (~90MB) |
| Label Map      | `models/label_maps.pkl`              |
