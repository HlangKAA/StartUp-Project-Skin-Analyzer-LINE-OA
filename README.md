# Skin Analyzer LINE OA

A comprehensive solution for analyzing skin conditions via LINE Official Account, powered by AI (Deep Learning) and a React LIFF Web App.

## 🚀 Features
- **AI Skin Analysis**: Analyze Dry, Normal, or Oily skin types from uploaded photos.
- **LINE Integration**: Works via standard LINE Chatbot and rich LIFF Web App.
- **Product Recommendations**: Suggests products based on analysis results.
- **Modern UI**: Built with React and TailwindCSS for a premium feel.

## 🛠 Tech Stack
- **Backend**: Python (FastAPI), PyTorch, SQLAlchemy (SQLite)
- **Frontend**: React (Vite), TailwindCSS, LINE LIFF SDK
- **Infrastructure**: ngrok (Tunneling)

## 📋 Prerequisites
Before you start, make sure you have:
1.  **Python 3.8+** installed.
2.  **Node.js 16+** installed.
3.  **LINE Developer Account** (Channel Secret & Access Token).
4.  **Google Gemini API Key** (optional, if enabling advanced features).

---

3.  **Install Dependencies** (First time only)
    - **Backend**:
      ```bash
      cd backend
      python -m venv .venv
      .venv\Scripts\activate
      pip install -r requirements.txt
      ```
    - **Frontend**:
      ```bash
      cd frontend
      npm install
      ```

4.  **Run Everything!**
    Double-click **`start_dev.bat`** in the root folder.
    - It will open 3 windows: Backend, Frontend, and ngrok Tunnel.
    - Copy the **ngrok URL** from the black terminal window.
    - Update your **LINE Webhook URL** to: `https://xxxx.ngrok-free.app/callback`

---

## 📂 Project Structure
```
.
├── backend/            # FastAPI Server & AI Model
│   ├── models/         # Pytorch weights (.pth)
│   ├── src/            # Application logic
│   └── run_tunnel.py   # Helper script for ngrok
├── frontend/           # React LIFF Application
│   ├── src/            # Components & Pages
│   └── public/         # Static assets
└── start_dev.bat       # One-click startup script
```

## ⚠️ Troubleshooting
- **Port 8000 already in use**: Close other terminal windows running python/uvicorn.
- **ngrok error**: The script uses `pyngrok`. If it fails, try running `pip install pyngrok` in the backend folder again.
- **Model not found**: Ensure `backend/models/best_skin_model.pth` exists. If you cloned this repo, you might need to download the model file separately if it wasn't included in git (due to size).
