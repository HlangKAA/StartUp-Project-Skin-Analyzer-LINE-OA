# Server Deployment Guide

This guide explains how to deploy the Skin Analyzer LINE OA application (Backend + Frontend) on a Linux server (e.g., Ubuntu).

## Prerequisites

- **OS**: Ubuntu 20.04 LTS or newer
- **Python**: 3.9+
- **Node.js**: 18+ (LTS)
- **Database**: MySQL or PostgreSQL (External or Local)
- **Web Server**: Nginx

## 1. Backend Deployment

### 1.1. Setup Python Environment
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Python and venv
sudo apt install python3-pip python3-venv libgl1-mesa-glx -y

# Clone repository (if not already done)
# git clone <your-repo-url>
# cd StartUp-Project-Skin-Analyzer-LINE-OA

# Create virtual environment
cd backend
python3 -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 1.2. Environment Variables
Create a `.env` file in the `backend` directory:
```bash
cp .env.example .env
nano .env
```
Fill in your production details:
```env
CHANNEL_SECRET=your_line_channel_secret
CHANNEL_ACCESS_TOKEN=your_line_channel_access_token
GEMINI_API_KEY=your_gemini_api_key
DATABASE_URL=mysql+mysqlconnector://user:password@localhost/dbname
```

### 1.3. Run with Gunicorn (Production)
Install Gunicorn:
```bash
pip install gunicorn
```
Create a systemd service to keep the backend running: `sudo nano /etc/systemd/system/lumina-backend.service`

```ini
[Unit]
Description=Gunicorn instance to serve Lumina Backend
After=network.target

[Service]
User=ubuntu
Group=www-data
WorkingDirectory=/path/to/StartUp-Project-Skin-Analyzer-LINE-OA/backend
Environment="PATH=/path/to/StartUp-Project-Skin-Analyzer-LINE-OA/backend/.venv/bin"
ExecStart=/path/to/StartUp-Project-Skin-Analyzer-LINE-OA/backend/.venv/bin/gunicorn -w 4 -k uvicorn.workers.UvicornWorker src.main:app --bind 0.0.0.0:8000

[Install]
WantedBy=multi-user.target
```
*Start and enable the service:*
```bash
sudo systemctl start lumina-backend
sudo systemctl enable lumina-backend
```

## 2. Frontend Deployment

### 2.1. Build React App
```bash
cd ../frontend

# Install dependencies
npm install

# Create .env
nano .env
# Add: VITE_API_BASE_URL=https://your-domain.com/api
# Add: VITE_LIFF_ID=your-liff-id

# Build for production
npm run build
```
The build output will be in `frontend/dist`.

### 2.2. Serve with Nginx
Install Nginx:
```bash
sudo apt install nginx -y
```
Configure Nginx: `sudo nano /etc/nginx/sites-available/lumina`

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend (Static Files)
    location / {
        root /path/to/StartUp-Project-Skin-Analyzer-LINE-OA/frontend/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Backend API Proxy
    location /api {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # LINE Webhook Proxy
    location /callback {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Static Files from Backend (Product Images)
    location /static {
        proxy_pass http://127.0.0.1:8000;
    }
}
```
*Enable site and restart Nginx:*
```bash
sudo ln -s /etc/nginx/sites-available/lumina /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 3. SSL Configuration (HTTPS)
LINE requires HTTPS for Webhooks. Use Certbot:
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## 4. Maintenance
- **Restart Backend**: `sudo systemctl restart lumina-backend`
- **Logs**: `journalctl -u lumina-backend -f`
