"""
Script to verify that all models are properly trained and can be loaded
"""
import os
import joblib

models_dir = "models"
models_to_check = [
    "model_sales_regressor.pkl",
    "model_profitability_classifier.pkl",
    "model_churn_detector.pkl",
    "model_anomaly_detector.pkl"
]

print("=" * 60)
print("MODEL VERIFICATION")
print("=" * 60)

all_ok = True

for model_name in models_to_check:
    model_path = os.path.join(models_dir, model_name)
    
    if os.path.exists(model_path):
        try:
            model = joblib.load(model_path)
            print(f"✓ {model_name}")
            print(f"  Type: {type(model).__name__}")
            print(f"  Size: {os.path.getsize(model_path) / 1024:.1f} KB")
        except Exception as e:
            print(f"✗ {model_name} - Failed to load: {e}")
            all_ok = False
    else:
        print(f"✗ {model_name} - FILE NOT FOUND")
        all_ok = False

print("=" * 60)

if all_ok:
    print("✓ All models are ready!")
else:
    print("✗ Some models are missing or corrupted.")
    print("\nRun this to train models:")
    print("  python create_models.py")

print("=" * 60)
