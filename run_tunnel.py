import sys
import time
from pyngrok import ngrok, conf

# Configuration
BACKEND_PORT = 8000
FRONTEND_PORT = 5173

# Optional: Set region if needed (e.g., 'ap' for Asia Pacific, 'us' for US)
# conf.get_default().region = "ap" 

try:
    print("🚀 Starting ngrok tunnels...")

    # Kill any existing ngrok sessions first (prevents ERR_NGROK_108)
    ngrok.kill()

    # 1. Start Backend Tunnel
    backend_url = ngrok.connect(BACKEND_PORT).public_url
    print(f"\n✅ [Backend] Tunnel Active:")
    print(f"   Local: http://127.0.0.1:{BACKEND_PORT}")
    print(f"   Public: {backend_url}")
    print(f"   👉 LINE Webhook URL: {backend_url}/callback")

    # 2. Start Frontend Tunnel
    frontend_url = ngrok.connect(FRONTEND_PORT).public_url
    print(f"\n✅ [Frontend] Tunnel Active:")
    print(f"   Local: http://127.0.0.1:{FRONTEND_PORT}")
    print(f"   Public: {frontend_url}")
    print(f"   👉 LINE LIFF Endpoint URL: {frontend_url}")

    print("\n" + "="*50)
    print("Please update these URLs in your LINE Developers Console.")
    print("Press Ctrl+C to stop all tunnels...")
    print("="*50)

    # Keep the script running
    while True:
        time.sleep(1)

except KeyboardInterrupt:
    print("\n🛑 Stopping tunnels...")
    ngrok.kill()
except Exception as e:
    print(f"\n❌ Error: {e}")
    ngrok.kill()
