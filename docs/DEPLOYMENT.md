# Deployment Guide

This guide covers how to deploy the Skin Analyzer application.
- **Backend**: Hugging Face Spaces (Docker)
- **Frontend**: Vercel
- **Local Development**: Running on your machine

---

## 1. Local Development (Running Locally)

Yes, you can absolutely run the project locally for testing and development.

### Backend (Python/FastAPI)
1. **Navigate to backend:** `cd backend`
2. **Activate Virtual Environment:**
   - Windows: `.venv\Scripts\activate`
   - Mac/Linux: `source .venv/bin/activate`
3. **Install Dependencies:** `pip install -r requirements.txt`
4. **Run Server:**
   ```bash
   uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
   ```
   *Server will run at `http://localhost:8000`*

### Frontend (React/Vite)
1. **Navigate to frontend:** `cd frontend`
2. **Install Dependencies:** `npm install`
3. **Start Dev Server:** `npm run dev`
   *App will open at `http://localhost:5173`*

---

## 2. Backend Deployment (Hugging Face Spaces)

We deploy the backend as a Docker container on Hugging Face Spaces.

### Prerequisites
- Hugging Face Account
- Created a **Space** (SDK: Docker)

### Steps
1. **Login to Hugging Face (Optional but recommended for CLI):**
   ```bash
   huggingface-cli login
   ```
2. **Push Code to Space:**
   You can push the entire repository, or just the backend folder if you set it up as a separate repo.
   
   If using the existing `deploy_hf.ps1` script (if restored) or manually:
   ```bash
   # Add your Space as a remote
   git remote add space https://huggingface.co/spaces/YOUR_USERNAME/YOUR_SPACE_NAME
   
   # Push to Space (force push to overwrite)
   git push --force space main
   ```
   
   *Tip: Ensure your `Dockerfile` is in the root of the Space repo or configured correctly.*

3. **Environment Variables (Secrets):**
   Go to your Space > **Settings** > **Variables and secrets**.
   Add the following **Secrets**:
   - `CHANNEL_SECRET`
   - `CHANNEL_ACCESS_TOKEN`
   - `GEMINI_API_KEY`
   - `DATABASE_URL`

---

## 3. Frontend Deployment (Vercel)

We deploy the React frontend to Vercel.

### Steps
1. **Install Vercel CLI:** `npm i -g vercel`
2. **Login:** `vercel login`
3. **Deploy:**
   Navigate to the frontend folder and run:
   ```bash
   cd frontend
   vercel
   ```
   - Follow the prompts.
   - For **Build Command**: `npm run build`
   - For **Output Directory**: `dist`

4. **Environment Variables:**
   Go to Vercel Dashboard > Project > Settings > Environment Variables.
   Add:
   - `VITE_API_BASE_URL`: Your Hugging Face Backend URL (e.g., `https://hlangkaa-lumina-backend.hf.space`)
   - `VITE_LIFF_ID`: Your LINE LIFF ID

5. **Redeploy:**
   If you added environment variables after deploying, redeploy:
   ```bash
   vercel --prod
   ```

---

## Troubleshooting

- **CORS Issues**: Ensure your Backend (`main.py`) allows origins from your Vercel domain.
- **Mixed Content**: Vercel serves via HTTPS, so your Backend MUST also be HTTPS (Hugging Face provides this automatically).
