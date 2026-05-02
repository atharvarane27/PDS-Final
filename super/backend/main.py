from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from routers import predict, analytics
from services.model_loader import load_models_and_data, process_uploaded_file
import logging
import os

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Superstore Sales Intelligence API")

# Configure CORS for Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    logger.info("Loading ML models and dataset...")
    load_models_and_data()
    logger.info("Startup complete.")

# Mount routers
app.include_router(predict.router, prefix="/predict", tags=["Predictions"])
app.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])

# File upload endpoint
@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    """Upload and process a CSV or Excel file"""
    try:
        # Save uploaded file temporarily
        upload_dir = os.path.join(os.path.dirname(__file__), "uploads")
        os.makedirs(upload_dir, exist_ok=True)
        
        file_path = os.path.join(upload_dir, file.filename)
        
        # Write file to disk
        content = await file.read()
        with open(file_path, "wb") as f:
            f.write(content)
        
        # Process the uploaded file
        result = process_uploaded_file(file_path)
        
        return {
            "status": "success",
            "message": f"File {file.filename} processed successfully",
            "rows": result.get("rows", 0),
            "columns": result.get("columns", 0)
        }
    except Exception as e:
        logger.error(f"Upload failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
async def root():
    return {"status": "ok", "message": "Superstore Sales Intelligence API is running"}
