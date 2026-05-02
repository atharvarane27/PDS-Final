import os
import joblib
import pandas as pd
import logging

logger = logging.getLogger(__name__)

# Module-level globals
df_processed = None
reg_pipe = None
clf_pipe = None
churn_model = None
iso_model = None

def load_models_and_data():
    global df_processed, reg_pipe, clf_pipe, churn_model, iso_model
    
    base_dir = os.path.dirname(os.path.dirname(__file__)) # superstore-dashboard/backend
    models_dir = os.path.join(base_dir, "models")
    root_dir = os.path.dirname(os.path.dirname(base_dir)) # Sales_Project
    
    # Load dataset
    data_path = os.path.join(models_dir, "superstore_processed_data.pkl")
    excel_path = os.path.join(root_dir, "Superstore.xlsx")
    
    try:
        df_processed = pd.read_pickle(data_path)
        logger.info("Successfully loaded superstore_processed_data.pkl")
    except Exception as e:
        logger.warning(f"Failed to load pickle dataset: {e}. Trying Excel fallback...")
        try:
            if os.path.exists(excel_path):
                df_processed = pd.read_excel(excel_path)
                logger.info(f"Successfully loaded {excel_path} as fallback")
            else:
                logger.error(f"Excel file not found at {excel_path}")
                df_processed = pd.DataFrame()
        except Exception as ex:
            logger.error(f"Failed to load Excel dataset: {ex}")
            df_processed = pd.DataFrame()
        
    # Load ML models
    try:
        reg_path = os.path.join(models_dir, "model_sales_regressor.pkl")
        if os.path.exists(reg_path):
            reg_pipe = joblib.load(reg_path)
            logger.info("Successfully loaded model_sales_regressor.pkl")
    except Exception as e:
        logger.warning(f"Sales regressor failed to load: {e}")

    try:
        clf_path = os.path.join(models_dir, "model_profitability_classifier.pkl")
        if os.path.exists(clf_path):
            clf_pipe = joblib.load(clf_path)
            logger.info("Successfully loaded model_profitability_classifier.pkl")
    except Exception as e:
        logger.warning(f"Profitability classifier failed to load: {e}")

    try:
        churn_path = os.path.join(models_dir, "model_churn_detector.pkl")
        if os.path.exists(churn_path):
            churn_model = joblib.load(churn_path)
            logger.info("Successfully loaded model_churn_detector.pkl")
    except Exception as e:
        logger.warning(f"Churn detector failed to load: {e}")

    try:
        iso_path = os.path.join(models_dir, "model_anomaly_detector.pkl")
        if os.path.exists(iso_path):
            iso_model = joblib.load(iso_path)
            logger.info("Successfully loaded model_anomaly_detector.pkl")
    except Exception as e:
        logger.warning(f"Anomaly detector failed to load: {e}")

def get_data():
    return df_processed

def get_models():
    return {
        "sales": reg_pipe,
        "profit": clf_pipe,
        "churn": churn_model,
        "anomaly": iso_model
    }
def process_uploaded_file(file_path: str) -> dict:
    """Process an uploaded CSV or Excel file and update the global dataframe"""
    global df_processed
    
    try:
        if file_path.endswith('.csv'):
            df_processed = pd.read_csv(file_path)
        elif file_path.endswith(('.xlsx', '.xls')):
            df_processed = pd.read_excel(file_path)
        else:
            raise ValueError("Unsupported file format. Use CSV or Excel.")
        
        logger.info(f"Processed uploaded file: {len(df_processed)} rows, {len(df_processed.columns)} columns")
        
        return {
            "rows": len(df_processed),
            "columns": len(df_processed.columns),
            "columns_list": list(df_processed.columns)
        }
    except Exception as e:
        logger.error(f"Failed to process uploaded file: {e}")
        raise