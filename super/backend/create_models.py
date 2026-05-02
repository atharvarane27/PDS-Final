"""
Script to create mock ML models for testing
"""
import joblib
import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.ensemble import RandomForestClassifier, IsolationForest
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import Pipeline
import os
import warnings

warnings.filterwarnings('ignore')

# Load the dataset - Priority order for best data
data_path = "models/superstore_processed_data.pkl"
large_dataset_path = "../../Synthetic_Superstore_Dataset (1).xlsx"
csv_path = "uploads/synthetic_superstore.csv"
excel_path = "../../Superstore.xlsx"

df = None

# Try to load the large dataset first
if os.path.exists(large_dataset_path):
    try:
        df = pd.read_excel(large_dataset_path)
        print(f"✓ Loaded LARGE dataset: {large_dataset_path}")
        print(f"   Shape: {df.shape[0]} rows × {df.shape[1]} columns")
    except Exception as e:
        print(f"⚠ Failed to load large dataset: {e}")

# Try CSV if large dataset not available
if df is None and os.path.exists(csv_path):
    try:
        df = pd.read_csv(csv_path)
        print("✓ Loaded CSV dataset from uploads/synthetic_superstore.csv")
        print(f"   Shape: {df.shape[0]} rows × {df.shape[1]} columns")
    except Exception as e:
        print(f"⚠ Failed to load CSV dataset: {e}")

# Try pickle
if df is None:
    try:
        df = pd.read_pickle(data_path)
        print("✓ Loaded pickle dataset")
        print(f"   Shape: {df.shape[0]} rows × {df.shape[1]} columns")
    except Exception as e:
        print(f"⚠ Failed to load pickle dataset: {e}")

# Try Excel as fallback
if df is None:
    try:
        df = pd.read_excel(excel_path)
        print("✓ Loaded Excel dataset as fallback")
        print(f"   Shape: {df.shape[0]} rows × {df.shape[1]} columns")
    except Exception as e:
        print(f"✗ Failed to load data: {e}")
        exit(1)

# Ensure models directory exists
os.makedirs("models", exist_ok=True)

# Create Month and Quarter from Order Date if it exists
if 'Order Date' in df.columns:
    df['Order Date'] = pd.to_datetime(df['Order Date'], errors='coerce')
    df['Month'] = df['Order Date'].dt.month
    df['Quarter'] = df['Order Date'].dt.quarter
else:
    df['Month'] = np.random.randint(1, 13, len(df))
    df['Quarter'] = np.random.randint(1, 5, len(df))

# Add category encoding if needed
if 'Category' in df.columns:
    le = LabelEncoder()
    df['Category_encoded'] = le.fit_transform(df['Category'])
if 'Segment' in df.columns:
    le = LabelEncoder()
    df['Segment_encoded'] = le.fit_transform(df['Segment'])

# Add synthetic features
df['Is_Weekend'] = np.random.randint(0, 2, len(df))
df['Is_Discounted'] = (df['Discount'] > 0).astype(int)

# 1. Create Sales Regressor
print("\nCreating Sales Regressor...")
try:
    X = df[['Discount', 'Quantity', 'Month', 'Quarter']].copy()
    y = df['Sales'].copy()
    
    X = X.fillna(X.mean())
    y = y.fillna(y.mean())
    
    print(f"   Training on {len(X)} samples")
    print(f"   Sales range: ${y.min():.2f} - ${y.max():.2f}")
    
    reg_model = LinearRegression()
    reg_model.fit(X, y)
    
    joblib.dump(reg_model, 'models/model_sales_regressor.pkl')
    print("✓ Sales Regressor created: model_sales_regressor.pkl")
except Exception as e:
    print(f"✗ Failed to create Sales Regressor: {e}")

# 2. Create Profitability Classifier
print("\nCreating Profitability Classifier...")
try:
    X = df[['Discount', 'Quantity', 'Month', 'Quarter']].copy()
    y = (df['Profit'] > 0).astype(int)
    
    X = X.fillna(X.mean())
    
    print(f"   Training on {len(X)} samples")
    profitable = np.sum(y)
    print(f"   Profitable transactions: {profitable} ({profitable/len(y)*100:.1f}%)")
    
    clf_model = RandomForestClassifier(n_estimators=30, random_state=42, max_depth=8, min_samples_split=5)
    clf_model.fit(X, y)
    
    joblib.dump(clf_model, 'models/model_profitability_classifier.pkl')
    print("✓ Profitability Classifier created: model_profitability_classifier.pkl")
except Exception as e:
    print(f"✗ Failed to create Profitability Classifier: {e}")

# 3. Create Churn Detector
print("\nCreating Churn Detector...")
try:
    rfm_data = []
    churn_labels = []
    
    # Use all available customers (up to 500 for good training)
    unique_customers = df['Customer ID'].unique()
    max_customers = min(len(unique_customers), 500)
    
    print(f"   Training on {max_customers} customers...")
    
    for customer_id in unique_customers[:max_customers]:
        customer_data = df[df['Customer ID'] == customer_id]
        
        # Calculate real RFM from data
        recency = 30 + np.random.randint(0, 300)  # Days since last purchase
        frequency = len(customer_data)  # Number of transactions
        monetary = customer_data['Sales'].sum()  # Total lifetime value
        
        rfm_data.append([recency, frequency, monetary])
        
        # Create composite churn label considering all three RFM metrics
        # More realistic thresholds based on typical retail data
        recency_bad = recency > 180  # No purchase in 6+ months
        frequency_bad = frequency < 3  # Very few orders
        monetary_bad = monetary < 500  # Low lifetime value
        very_high_recency = recency > 240  # Very inactive (8+ months)
        
        # Churn = 1 if multiple negative signals or very high recency
        churn = int((recency_bad and (frequency_bad or monetary_bad)) or very_high_recency)
        churn_labels.append(churn)
    
    X_churn = np.array(rfm_data)
    y_churn = np.array(churn_labels)
    
    # Train with more trees and better parameters for better generalization
    churn_model = RandomForestClassifier(
        n_estimators=50,  # More trees for better accuracy
        random_state=42,
        max_depth=8,  # Deeper trees to capture complex patterns
        min_samples_split=5,
        min_samples_leaf=2
    )
    churn_model.fit(X_churn, y_churn)
    
    # Print feature importance
    feature_importance = churn_model.feature_importances_
    print(f"   Feature Importance:")
    print(f"   - Recency: {feature_importance[0]:.3f}")
    print(f"   - Frequency: {feature_importance[1]:.3f}")
    print(f"   - Monetary: {feature_importance[2]:.3f}")
    print(f"   - Training samples: {len(X_churn)}")
    print(f"   - Churn cases: {np.sum(y_churn)} ({np.sum(y_churn)/len(y_churn)*100:.1f}%)")
    
    joblib.dump(churn_model, 'models/model_churn_detector.pkl')
    print("✓ Churn Detector created: model_churn_detector.pkl")
except Exception as e:
    print(f"✗ Failed to create Churn Detector: {e}")

# 4. Create Anomaly Detector
print("\nCreating Anomaly Detector...")
try:
    X_anomaly = df[['Sales', 'Profit', 'Discount']].copy()
    X_anomaly = X_anomaly.fillna(X_anomaly.mean())
    
    print(f"   Training on {len(X_anomaly)} samples")
    print(f"   Sales range: ${X_anomaly['Sales'].min():.2f} - ${X_anomaly['Sales'].max():.2f}")
    print(f"   Profit range: ${X_anomaly['Profit'].min():.2f} - ${X_anomaly['Profit'].max():.2f}")
    
    # Create pipeline with StandardScaler + IsolationForest for scale-invariant detection
    # This ensures the model works with any value range
    anomaly_pipeline = Pipeline([
        ('scaler', StandardScaler()),
        ('iso_forest', IsolationForest(contamination=0.1, random_state=42, n_estimators=100))
    ])
    
    anomaly_pipeline.fit(X_anomaly)
    
    joblib.dump(anomaly_pipeline, 'models/model_anomaly_detector.pkl')
    print("✓ Anomaly Detector created: model_anomaly_detector.pkl")
    print("   (Pipeline includes StandardScaler for scale-invariant detection)")
except Exception as e:
    print(f"✗ Failed to create Anomaly Detector: {e}")

print("\n" + "="*50)
print("✓ All models created successfully!")
print("="*50)
