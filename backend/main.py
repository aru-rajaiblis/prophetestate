import numpy as np
import xgboost as xgb
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from worker import celery_predict_task, celery_app
from celery.result import AsyncResult

app = FastAPI(title="ProphetEstate ML API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = xgb.XGBRegressor()
model_path = "house_price_xgb_model.json"
model_loaded = False

# Load model secara aman agar server tidak crash jika file model belum dibuat
try:
    if os.path.exists(model_path):
        model.load_model(model_path)
        model_loaded = True
        print(f"Loaded XGBoost model successfully from {model_path}")
    else:
        print(f"Model file '{model_path}' not found. API will use fallback estimation formula.")
except Exception as e:
    print(f"Error loading XGBoost model: {e}. API will use fallback estimation formula.")

class fiturRumah(BaseModel):
    sqft_living: int
    bedrooms: int
    bathrooms: float
    view: int
    waterfront: int

@app.post("/api/predict")
@app.post("/api/v1/predict/async")
async def prediksi(data: fiturRumah):
    task = celery_predict_task.delay(data.model_dump())

    return {
        "message": "Task Berhasil Masuk Ke Antrean",
        "task_id": task.id,
        "status": "QUEUED",
        "status_check_url": f"/status/{task.id}"
    }

@app.get("/status/{task_id}")
@app.get("/api/v1/tasks/{task_id}")
async def get_status(task_id: str):
    """
    Endpoint untuk mengecek status dan mengambil hasil prediksi berdasarkan task_id.
    """
    task_result = AsyncResult(task_id, app=celery_app)
    
    response = {
        "task_id": task_id,
        "status": task_result.status,  # PENDING, STARTED, SUCCESS, FAILURE
    }

    if task_result.status == "PENDING":
        response["progress"] = 15
        response["result"] = None
    elif task_result.status == "STARTED":
        response["progress"] = 50
        response["result"] = None
    elif task_result.status == "SUCCESS":
        response["progress"] = 100
        response["result"] = task_result.result
    elif task_result.status == "FAILURE":
        response["progress"] = 0
        response["error"] = str(task_result.result)

    return response