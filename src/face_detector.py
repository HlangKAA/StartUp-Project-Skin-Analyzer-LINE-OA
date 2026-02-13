"""
Face Detector Module
Uses OpenCV Haar Cascade to check if a face is present in an image.
Fast and reliable, no external model download needed.
"""
import cv2
import numpy as np

# Load Haar Cascade model once at startup (built into OpenCV, no extra files needed)
print("🔄 Loading Face Detection model...")
_face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
print("✅ Face Detection model loaded!")


def check_face(image_bytes: bytes) -> str:
    """
    Check face detection in the given image bytes.
    Returns:
        'ok'             - exactly 1 face found
        'no_face'        - no face detected
        'multiple_faces' - more than 1 face detected
    """
    try:
        # Convert bytes to numpy array
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            print("⚠️ Face Detection: Could not decode image")
            return "no_face"

        # Convert to grayscale for Haar Cascade
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

        # Detect faces
        faces = _face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.1,
            minNeighbors=5,
            minSize=(60, 60)
        )

        face_count = len(faces)

        if face_count == 0:
            print("❌ Face Detection: No face detected")
            return "no_face"
        elif face_count == 1:
            print("✅ Face Detection: Found 1 face")
            return "ok"
        else:
            print(f"❌ Face Detection: Found {face_count} faces (only 1 allowed)")
            return "multiple_faces"

    except Exception as e:
        print(f"⚠️ Face Detection Error: {e}")
        return "ok"
