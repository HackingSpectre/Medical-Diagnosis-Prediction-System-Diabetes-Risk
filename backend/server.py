"""
Flask backend for Diabetes Prediction System
Loads trained Random Forest model and serves predictions via REST API
"""

import os
import sys
import json
import joblib
import numpy as np
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for cross-origin requests from frontend

# Load pre-trained model and metadata
MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', '..', 'model.pkl')
METADATA_PATH = os.path.join(os.path.dirname(__file__), '..', '..', 'metadata.pkl')

# Check if model files exist
if not os.path.exists(MODEL_PATH):
    print(f"ERROR: Model file not found at {MODEL_PATH}")
    print("Please run the diabetes_prediction.ipynb notebook first to generate the model.")
    sys.exit(1)

try:
    model = joblib.load(MODEL_PATH)
    metadata = joblib.load(METADATA_PATH)
    print(f"✓ Model loaded from {MODEL_PATH}")
    print(f"✓ Metadata loaded from {METADATA_PATH}")
except Exception as e:
    print(f"ERROR loading model: {e}")
    sys.exit(1)

# Expected feature names (order matters)
EXPECTED_FEATURES = ['Pregnancies', 'Glucose', 'BloodPressure', 'SkinThickness', 'Insulin', 'BMI', 'DiabetesPedigreeFunction', 'Age']


@app.route('/predict', methods=['POST'])
def predict():
    """
    Predict diabetes risk from patient health data.
    
    Expected JSON input:
    {
        "age": 45,
        "pregnancies": 2,
        "glucose": 150,
        "blood_pressure": 80,
        "skin_thickness": 20,
        "insulin": 100,
        "bmi": 28.5,
        "dpf": 0.5
    }
    
    Returns:
    {
        "probability": 0.72,
        "risk_label": "High Risk",
        "message": "..."
    }
    """
    try:
        # Get JSON data
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['age', 'pregnancies', 'glucose', 'blood_pressure', 'skin_thickness', 'insulin', 'bmi', 'dpf']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Map frontend field names to model feature names
        input_data = {
            'Pregnancies': data['pregnancies'],
            'Glucose': data['glucose'],
            'BloodPressure': data['blood_pressure'],
            'SkinThickness': data['skin_thickness'],
            'Insulin': data['insulin'],
            'BMI': data['bmi'],
            'DiabetesPedigreeFunction': data['dpf'],
            'Age': data['age']
        }
        
        # Create DataFrame with correct feature order
        X = pd.DataFrame([input_data])[EXPECTED_FEATURES]
        
        # Get prediction probability
        probability = model.predict_proba(X)[0, 1]  # Probability of diabetes (class 1)
        
        # Determine risk label
        if probability > 0.7:
            risk_label = "High Risk"
        elif probability > 0.4:
            risk_label = "Medium Risk"
        else:
            risk_label = "Low Risk"
        
        # Return result
        return jsonify({
            'probability': float(probability),
            'risk_label': risk_label,
            'message': f'Diabetes risk probability: {probability:.2%}'
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint."""
    return jsonify({'status': 'healthy', 'model_loaded': True}), 200


@app.route('/', methods=['GET'])
def index():
    """Root endpoint."""
    return jsonify({
        'service': 'Diabetes Prediction System',
        'version': '1.0',
        'endpoints': [
            {'path': '/predict', 'method': 'POST', 'description': 'Predict diabetes risk'},
            {'path': '/health', 'method': 'GET', 'description': 'Health check'}
        ]
    }), 200


if __name__ == '__main__':
    print("\n" + "="*60)
    print("Diabetes Prediction System - Backend Server")
    print("="*60)
    print("Starting Flask server on http://localhost:5000")
    print("Press Ctrl+C to stop the server")
    print("="*60 + "\n")
    app.run(debug=True, host='localhost', port=5000)
