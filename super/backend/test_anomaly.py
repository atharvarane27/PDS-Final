"""
Diagnostic script for anomaly detection testing
"""
import os
import sys
import joblib
import pandas as pd
import numpy as np

models_dir = "models"
model_path = os.path.join(models_dir, "model_anomaly_detector.pkl")

print("=" * 70)
print("ANOMALY DETECTOR DIAGNOSTIC")
print("=" * 70)

if not os.path.exists(model_path):
    print(f"✗ Model not found at: {model_path}")
    print("\nRun 'python create_models.py' to train the model first.")
    sys.exit(1)

try:
    model = joblib.load(model_path)
    print(f"✓ Model loaded successfully")
    print(f"  Type: {type(model).__name__}")
    
    # Check if it's a Pipeline
    if hasattr(model, 'named_steps'):
        print(f"  Pipeline steps: {list(model.named_steps.keys())}")
        
        # Get the scaler to understand the data ranges
        if 'scaler' in model.named_steps:
            scaler = model.named_steps['scaler']
            print(f"\n  Scaler - Mean values:")
            print(f"    Sales: {scaler.mean_[0]:.2f}")
            print(f"    Profit: {scaler.mean_[1]:.2f}")
            print(f"    Discount: {scaler.mean_[2]:.2f}")
            print(f"  Scaler - Std Dev:")
            print(f"    Sales: {scaler.scale_[0]:.2f}")
            print(f"    Profit: {scaler.scale_[1]:.2f}")
            print(f"    Discount: {scaler.scale_[2]:.2f}")
    
    print("\n" + "=" * 70)
    print("TEST DATA FOR ANOMALY DETECTION")
    print("=" * 70)
    
    # Test cases
    test_cases = [
        {
            "name": "NORMAL #1 (Low transaction, typical)",
            "sales": 200.00,
            "profit": 50.00,
            "discount": 0.15,
        },
        {
            "name": "NORMAL #2 (Medium transaction, typical)",
            "sales": 500.00,
            "profit": 100.00,
            "discount": 0.10,
        },
        {
            "name": "NORMAL #3 (High transaction, typical)",
            "sales": 800.00,
            "profit": 200.00,
            "discount": 0.05,
        },
        {
            "name": "ANOMALY #1 (Loss with high discount)",
            "sales": 500.00,
            "profit": -150.00,
            "discount": 0.40,
        },
        {
            "name": "ANOMALY #2 (Extreme loss)",
            "sales": 300.00,
            "profit": -500.00,
            "discount": 0.50,
        },
        {
            "name": "ANOMALY #3 (Impossibly high margin)",
            "sales": 100.00,
            "profit": 500.00,
            "discount": 0.00,
        },
        {
            "name": "LARGE NORMAL (Big revenue, healthy margin)",
            "sales": 250000.00,
            "profit": 45000.00,
            "discount": 0.10,
        },
        {
            "name": "LARGE ANOMALY (Huge loss on big sale)",
            "sales": 300000.00,
            "profit": -80000.00,
            "discount": 0.40,
        },
        {
            "name": "LARGE ANOMALY (Unrealistic profit)",
            "sales": 200000.00,
            "profit": 500000.00,
            "discount": 0.00,
        },
    ]
    
    for test in test_cases:
        data = pd.DataFrame([{
            'Sales': test['sales'],
            'Profit': test['profit'],
            'Discount': test['discount']
        }])
        
        try:
            prediction = model.predict(data)[0]
            is_anomaly = prediction == -1
            
            profit_margin = (test['profit'] / test['sales'] * 100) if test['sales'] > 0 else 0
            
            result = "🚨 ANOMALY" if is_anomaly else "✓ NORMAL"
            print(f"\n{result} - {test['name']}")
            print(f"  Sales: ${test['sales']:.2f}")
            print(f"  Profit: ${test['profit']:.2f}")
            print(f"  Discount: {test['discount']*100:.0f}%")
            print(f"  Margin: {profit_margin:.1f}%")
        except Exception as e:
            print(f"\n✗ Error testing: {test['name']}")
            print(f"  {str(e)}")
    
    print("\n" + "=" * 70)
    
except Exception as e:
    print(f"✗ Failed to load model: {e}")
    sys.exit(1)
