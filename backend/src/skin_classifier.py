import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
import pickle
import io
import os

class SkinClassifier:
    def __init__(self, model_path, label_map_path):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        print(f"Using device: {self.device}")
        
        self.labels = self._load_labels(label_map_path)
        self.model = self._load_model(model_path)
        
        # Standard ImageNet normalization and resize for ResNet
        self.transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])

    def _load_labels(self, path):
        """Load label mapping from pickle file."""
        if not os.path.exists(path):
            print(f"Warning: {path} not found. Using default labels for testing.")
            return {0: "Dry", 1: "Normal", 2: "Oily"}
        
        try:
            with open(path, "rb") as f:
                data = pickle.load(f)
                # Check if the pickle contains the mapping inside a key (e.g. 'index_label')
                if isinstance(data, dict) and 'index_label' in data:
                    return data['index_label']
                return data
        except Exception as e:
            print(f"Error loading labels: {e}")
            return {0: "Error", 1: "Error", 2: "Error"}

    def _load_model(self, path):
        """Load ResNet50 model with custom head."""
        # Initialize ResNet50 architecture
        # weights=None because we will load our own weights
        model = models.resnet50(weights=None) 
        
        # Modify the final fully connected layer to match our number of classes (3)
        num_ftrs = model.fc.in_features
        model.fc = nn.Linear(num_ftrs, 3)
        
        if os.path.exists(path):
            try:
                state_dict = torch.load(path, map_location=self.device)
                model.load_state_dict(state_dict)
                print(f"Successfully loaded model from {path}")
            except Exception as e:
                print(f"Error loading model weights: {e}")
        else:
            print(f"Warning: {path} not found. Model is using random weights (for testing only).")
        
        model = model.to(self.device)
        model.eval() # Set to evaluation mode
        return model

    def predict(self, image_bytes):
        """
        Predict skin type from image bytes.
        Returns: Dict with 'skin_type' (str) and 'confidence' (float)
        """
        try:
            # Load image from bytes
            image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
            
            # Preprocess
            tensor = self.transform(image).unsqueeze(0).to(self.device)
            
            # Inference
            with torch.no_grad():
                outputs = self.model(tensor)
                probabilities = torch.nn.functional.softmax(outputs, dim=1)
                confidence, predicted_idx = torch.max(probabilities, 1)
                
            class_id = predicted_idx.item()
            confidence_score = confidence.item()
            
            return {
                'skin_type': self.labels.get(class_id, f"Unknown ({class_id})"),
                'confidence': round(confidence_score * 100, 2)  # Convert to percentage
            }
            
        except Exception as e:
            print(f"Prediction error: {e}")
            return {
                'skin_type': "Error",
                'confidence': 0.0
            }

# Instantiate a global classifier to be imported by main.py
# Paths are relative to the project root where main.py is run
classifier = SkinClassifier(
    model_path="models/best_skin_model.pth", 
    label_map_path="models/label_maps.pkl"
)
