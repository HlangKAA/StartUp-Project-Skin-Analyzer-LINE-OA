# Backend Structure

> Skin Analyzer LINE OA - Python/FastAPI Backend

## Overview

The backend is a **Python FastAPI** application that provides:

- **Skin type classification** using a ResNet50 deep learning model
- **LINE Bot integration** for webhook handling and messaging (via `line_handlers.py`)
- **AI chatbot** powered by Google Gemini for skincare advice
- **Product recommendations** based on skin analysis results (from `products` table)

---

## Technology Stack

| Category         | Technology                              |
| ---------------- | --------------------------------------- |
| Framework        | FastAPI + Uvicorn                       |
| Database         | SQLAlchemy ORM (MySQL/PostgreSQL/SQLite) |
| ML Framework     | PyTorch + TorchVision                   |
| Face Detection   | OpenCV (Haar Cascade)                   |
| LINE Integration | line-bot-sdk                            |
| AI Chat          | google-generativeai (Gemini)            |
| Image Processing | Pillow, OpenCV                          |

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
    ├── database.py       # Database connection setup (MySQL/PostgreSQL/SQLite)
    ├── models.py         # SQLAlchemy ORM models
    ├── skin_classifier.py # ML skin type classifier
    ├── face_detector.py  # Face detection pre-check (OpenCV Haar Cascade)
    ├── line_handlers.py  # LINE webhook & message handling logic
    ├── ai_chat.py        # Gemini AI chatbot
    ├── recommender.py    # Product recommendation engine
    └── seed_products.py  # Script to seed product data from CSV
```

---

## Core Modules

### `main.py` - Application Entry Point

- FastAPI application with CORS middleware
- LINE webhook handler (`/callback`)
- REST API endpoints for frontend integration (`/api/products`, `/api/history`)
- `/api/analyze`: Face detection → Skin analysis → Product recommendations

### `line_handlers.py` - LINE Logic

- **Webhook Handler**: Processes `MessageEvent` (Text, Image) and `PostbackEvent`.
- **Flex Messages**: Builds and sends the "Pink Theme" analysis result message.
- **Chat Logic**: Manages AI chat sessions and timeouts.

### `models.py` - ORM Models

| Model              | Fields                                                                 | Purpose                 |
| ------------------ | ---------------------------------------------------------------------- | ----------------------- |
| **User**           | `id`, `line_user_id`, `display_name`, `picture_url`, `gender`, `birth_date` | Stores LINE users       |
| **Product**        | `id`, `name`, `brand`, `price`, `target_skin_type`, `properties` (JSON), `shopee_url` | Stores skincare products |
| **Favorite**       | `id`, `user_id` (FK), `product_id` (FK), `created_at`                  | Stores user favorites   |
| **AnalysisResult** | `id`, `user_id`, `skin_type`, `confidence_score`, `recommendations`, `image_path` | Stores analysis history |
| **Feedback**       | `id`, `user_id` (FK), `line_user_id`, `accuracy_rating`, `usability_rating`, `speed_rating`, `liked_most`, `problems`, `feature_request` | Stores user feedback |

### `skin_classifier.py` - ML Classifier

- **Architecture**: ResNet50 with custom 3-class output layer
- **Classes**: Dry, Normal, Oily
- **Input**: 224×224 RGB images (ImageNet normalization)

### `face_detector.py` - Face Detection

- **Method**: OpenCV Haar Cascade (`haarcascade_frontalface_default.xml`)
- **Singleton**: Model loads once at startup for fast inference
- **Returns**: `'ok'` (1 face), `'no_face'` (0 faces), `'multiple_faces'` (2+ faces)
- Pre-check before ResNet50 analysis to ensure valid face input

### `seed_products.py` - Data Seeding

- Reads from `src/data/products.csv`
- Populates the `products` table
- Compatible with both PostgreSQL and MySQL
- Run with: `python -m src.seed_products`

---

## API Endpoints

| Method | Endpoint                      | Description                         |
| ------ | ----------------------------- | ----------------------------------- |
| `GET`  | `/`                           | Health check                        |
| `GET`  | `/debug`                      | List files in static directory      |
| `POST` | `/callback`                   | LINE webhook receiver               |
| `POST` | `/api/analyze`                | Analyze skin image (multipart form) |
| `POST` | `/api/send-flex-result`       | Send analysis result via LINE Push  |
| `GET`  | `/api/history/{line_user_id}` | Get user's analysis history         |
| `GET`  | `/api/user/{line_user_id}`    | Get user profile details            |
| `PUT`  | `/api/user/{line_user_id}`    | Update user profile details         |
| `GET`  | `/api/products`               | Get all products                    |
| `GET`  | `/api/products/skin-type/{type}`| Get products by skin type         |
| `GET`  | `/api/products/{id}`          | Get product details                 |
| `GET`  | `/api/favorites/{user_id}`    | Get user's favorite products        |
| `POST` | `/api/favorites`              | Add product to favorites            |
| `DELETE`| `/api/favorites/{user_id}/{product_id}` | Remove product from favorites |
| `POST` | `/api/feedback`               | Submit user feedback (ratings + text) |

### POST `/api/analyze`

**Request (multipart/form-data):**

```
file: <image file>
line_user_id: <string>
```

**Response (success):**

```json
{
  "success": true,
  "skin_type": "Oily",
  "confidence": 85.42,
  "recommendations": [...],
  "result_id": 1
}
```

**Error Responses (HTTP 400):**

| Detail                     | Meaning              |
| -------------------------- | -------------------- |
| `no_face_detected`         | No face found        |
| `multiple_faces_detected`  | More than 1 face     |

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
# MySQL
DATABASE_URL=mysql+mysqlconnector://user:pass@host:3306/dbname
# PostgreSQL (Supabase)
# DATABASE_URL=postgresql://user:pass@host:5432/postgres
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
