from fastapi import APIRouter, HTTPException
import pandas as pd
import numpy as np
import logging
from schemas.inputs import SalesPredictionInput, ChurnInput, AnomalyInput
from services.model_loader import get_models

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/sales")
async def predict_sales(input_data: SalesPredictionInput):
    models = get_models()
    model = models.get("sales")
    if not model:
        raise HTTPException(status_code=503, detail="Model not loaded")
        
    try:
        # Only use features the model was trained on
        df = pd.DataFrame([{
            'Discount': input_data.discount,
            'Quantity': input_data.quantity,
            'Month': input_data.month,
            'Quarter': input_data.quarter
        }])
        
        prediction = model.predict(df)[0]
        return {"predicted_sales": float(prediction)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/profitability")
async def predict_profitability(input_data: SalesPredictionInput):
    models = get_models()
    model = models.get("profit")
    if not model:
        raise HTTPException(status_code=503, detail="Model not loaded")
        
    try:
        # Only use features the model was trained on
        df = pd.DataFrame([{
            'Discount': input_data.discount,
            'Quantity': input_data.quantity,
            'Month': input_data.month,
            'Quarter': input_data.quarter
        }])
        
        prediction = model.predict(df)[0]
        prob = model.predict_proba(df)[0][1] # Probability of class 1 (Profitable)
        
        return {
            "is_profitable": bool(prediction == 1),
            "probability": float(prob * 100)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/churn")
async def predict_churn(input_data: ChurnInput):
    models = get_models()
    model = models.get("churn")
    if not model:
        raise HTTPException(status_code=503, detail="Model not loaded")
        
    try:
        # Prepare data as numpy array - features: [Recency, Frequency, Monetary]
        features = np.array([[
            float(input_data.recency), 
            float(input_data.frequency), 
            float(input_data.monetary)
        ]])
        
        # Get churn probability from the model
        prob = 50.0  # default fallback
        
        try:
            # Try predict_proba first (works for RandomForest)
            proba = model.predict_proba(features)[0]
            # For binary classification: proba[0] = not churn (0), proba[1] = churn (1)
            if len(proba) > 1:
                prob = float(proba[1] * 100)  # Probability of class 1 (churn)
            else:
                prob = float(proba[0] * 100)
        except Exception as proba_error:
            logger.warning(f"predict_proba failed: {proba_error}")
            try:
                # Fallback: use decision_function if available
                decision = model.decision_function(features)[0]
                prob = float(1 / (1 + np.exp(-decision)) * 100)
            except Exception as decision_error:
                logger.warning(f"decision_function failed: {decision_error}")
                # Final fallback: use raw prediction
                try:
                    prediction = model.predict(features)[0]
                    prob = float(prediction) * 100
                except:
                    prob = 50.0
        
        # Determine risk level based on probability
        if prob > 60:
            risk_level = "High"
        elif prob > 30:
            risk_level = "Medium"
        else:
            risk_level = "Low"
        
        return {
            "will_churn": prob > 60,
            "churn_probability": round(prob, 2),
            "risk_level": risk_level,
            "recency_days": int(input_data.recency),
            "frequency": int(input_data.frequency),
            "monetary_value": round(float(input_data.monetary), 2)
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Churn prediction error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Churn prediction error: {str(e)}")

@router.get("/churn-analysis")
async def churn_analysis_dataset():
    """Analyze churn risk across entire customer dataset"""
    from services.model_loader import get_data
    
    models = get_models()
    model = models.get("churn")
    if not model:
        raise HTTPException(status_code=503, detail="Churn model not loaded")
    
    try:
        df = get_data()
        if df is None or df.empty:
            raise HTTPException(status_code=503, detail="Dataset not loaded")
        
        # Compute RFM metrics for each customer
        # Assuming we have Order ID, Customer ID, Sales columns
        if 'Customer ID' not in df.columns:
            raise HTTPException(status_code=400, detail="Customer ID column required")
        
        # Group by customer to calculate RFM
        customer_metrics = []
        
        for customer_id in df['Customer ID'].unique():
            customer_data = df[df['Customer ID'] == customer_id]
            
            # Recency: days since last order (approximate using row count)
            recency = len(df) - len(customer_data) + 1
            
            # Frequency: number of orders
            frequency = len(customer_data)
            
            # Monetary: total sales
            monetary = customer_data['Sales'].sum() if 'Sales' in customer_data.columns else 0
            
            customer_metrics.append({
                'customer_id': customer_id,
                'recency': int(recency),
                'frequency': int(frequency),
                'monetary': float(monetary)
            })
        
        # Run churn prediction on all customers
        churn_results = []
        for metric in customer_metrics:
            try:
                arr = np.array([[metric['recency'], metric['frequency'], metric['monetary']]])
                
                # Get probability
                try:
                    proba = model.predict_proba(arr)[0]
                    prob = float(proba[1] * 100) if len(proba) > 1 else float(max(proba) * 100)
                except:
                    try:
                        decision = model.decision_function(arr)[0]
                        prob = float(1 / (1 + np.exp(-decision)) * 100)
                    except:
                        prob = 50.0
                
                # Determine risk level
                if prob > 60:
                    risk_level = "High"
                elif prob > 30:
                    risk_level = "Medium"
                else:
                    risk_level = "Low"
                
                churn_results.append({
                    'customer_id': metric['customer_id'],
                    'churn_probability': prob,
                    'risk_level': risk_level
                })
            except Exception:
                continue
        
        # Calculate statistics
        if not churn_results:
            raise HTTPException(status_code=500, detail="Could not analyze churn for any customers")
        
        high_risk_count = sum(1 for r in churn_results if r['risk_level'] == 'High')
        medium_risk_count = sum(1 for r in churn_results if r['risk_level'] == 'Medium')
        low_risk_count = sum(1 for r in churn_results if r['risk_level'] == 'Low')
        total_customers = len(churn_results)
        
        high_risk_percentage = (high_risk_count / total_customers * 100) if total_customers > 0 else 0
        medium_risk_percentage = (medium_risk_count / total_customers * 100) if total_customers > 0 else 0
        low_risk_percentage = (low_risk_count / total_customers * 100) if total_customers > 0 else 0
        
        avg_churn_prob = sum(r['churn_probability'] for r in churn_results) / len(churn_results)
        
        return {
            "total_customers": total_customers,
            "high_risk_customers": high_risk_count,
            "high_risk_percentage": round(high_risk_percentage, 2),
            "medium_risk_customers": medium_risk_count,
            "medium_risk_percentage": round(medium_risk_percentage, 2),
            "low_risk_customers": low_risk_count,
            "low_risk_percentage": round(low_risk_percentage, 2),
            "average_churn_probability": round(avg_churn_prob, 2),
            "top_churn_risk_customers": sorted(churn_results, key=lambda x: x['churn_probability'], reverse=True)[:10]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Churn analysis failed: {str(e)}")

def _anomaly_rule_flags(sales: float, profit: float, discount: float):
    flags = []

    if sales <= 0:
        flags.append("Sales must be positive")
    if discount < 0 or discount > 0.6:
        flags.append("Discount out of valid range")
    if sales > 0:
        margin = profit / sales * 100
        if margin < -40:
            flags.append("Very low profit margin")
        if margin > 200:
            flags.append("Unrealistic profit margin")
        if margin < 0 and discount > 0.35:
            flags.append("Loss with high discount")
        if profit < -sales * 0.4:
            flags.append("Large negative profit")
        if profit > sales * 2:
            flags.append("Profit unusually high relative to sales")

    return flags

@router.post("/anomaly")
async def predict_anomaly(input_data: AnomalyInput):
    models = get_models()
    model = models.get("anomaly")
    if not model:
        raise HTTPException(status_code=503, detail="Model not loaded")

    try:
        sales = float(input_data.sales)
        profit = float(input_data.profit)
        discount = float(input_data.discount)

        data_df = pd.DataFrame([{
            'Sales': sales,
            'Profit': profit,
            'Discount': discount
        }])

        try:
            prediction = model.predict(data_df)
        except Exception:
            # Fallback for raw model objects
            prediction = model.predict(np.array([[sales, profit, discount]]))

        pred_value = int(prediction[0])
        model_anomaly = pred_value == -1

        anomaly_score = None
        try:
            if hasattr(model, 'score_samples'):
                anomaly_score = float(model.score_samples(data_df)[0])
            else:
                anomaly_score = float(model.score_samples(np.array([[sales, profit, discount]]))[0])
        except Exception:
            anomaly_score = None

        rule_flags = _anomaly_rule_flags(sales, profit, discount)
        rule_anomaly = len(rule_flags) > 0
        is_anomaly = model_anomaly or rule_anomaly

        profit_margin = (profit / sales * 100) if sales > 0 else 0

        return {
            "is_anomaly": is_anomaly,
            "label": "Anomaly Detected" if is_anomaly else "Normal Transaction",
            "sales": sales,
            "profit": profit,
            "discount": discount,
            "profit_margin": round(profit_margin, 2),
            "model_anomaly": model_anomaly,
            "rule_anomaly": rule_anomaly,
            "rule_flags": rule_flags,
            "anomaly_score": anomaly_score,
            "confidence": "High" if is_anomaly else "Normal"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Anomaly detection error: {str(e)}")
