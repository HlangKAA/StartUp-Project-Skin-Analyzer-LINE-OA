# StartUp-Project-Skin-Analyzer-LINE-OA

A LINE Official Account (OA) bot that analyzes skin conditions from user-submitted images using AI (Google Gemini and potentially local models). Providing personalized skincare recommendations.

## Prerequisites

- Python 3.8 or higher
- A LINE Developer Account (for Channel Secret & Access Token)
- Google Gemini API Key
- [ngrok](https://ngrok.com/) (for local development webhook tunneling)

## Installation

1.  **Clone the repository** (or download the source code):
    ```bash
    git clone <your-repo-url>
    cd StartUp-Project-Skin-Analyzer-LINE-OA
    ```

2.  **Create and activate a virtual environment**:
    ```bash
    # Windows
    python -m venv venv
    .\venv\Scripts\activate

    # macOS/Linux
    python3 -m venv venv
    source venv/bin/activate
    ```

3.  **Install dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

## Configuration

1.  **Environment Variables**:
    - Copy `.env.example` to a new file named `.env`.
    - Open `.env` and fill in your credentials:
      ```env
      CHANNEL_SECRET=your_line_channel_secret
      CHANNEL_ACCESS_TOKEN=your_line_channel_access_token
      GEMINI_API_KEY=your_gemini_api_key
      ```

## Running the Application

1.  **Start the FastAPI server**:
    ```bash
    uvicorn src.main:app --reload --port 8000
    ```

2.  **Start ngrok (in a separate terminal)**:
    ```bash
    ngrok http 8000
    ```

3.  **Update LINE Webhook**:
    - Copy the `https` URL provided by ngrok (e.g., `https://xxxx-xx-xx-xx.ngrok-free.app`).
    - Go to the LINE Developers Console -> Messaging API -> Webhook settings.
    - Paste the URL and append `/callback` (e.g., `https://xxxx-xx-xx-xx.ngrok-free.app/callback`).
    - Click "Verify" to check the connection.

## Usage

- Add the LINE OA as a friend.
- Send an image of a face to the bot.
- The bot will analyze the skin condition and reply with a recommendation.

## Project Structure

- `src/`: Source code directory.
  - `api.py`: Main entry point for the FastAPI application.
  - `services/`: Business logic and external service integrations.
- `models/`: Directory for storing local AI models (ignored by git).
- `data/`: Directory for dataset or temporary data storage.
- `notebooks/`: Jupyter notebooks for experiments.