import time
import os
import numpy as np
import xgboost as xgb
from celery import Celery

# 1. Inisialisasi Celery dengan Redis Broker & Result Backend
celery_app = Celery(
    "ml_tasks",
    broker="redis://localhost:6379/0",
    backend="redis://localhost:6379/0"
)

# 2. Inisialisasi & Load Model XGBoost
model = xgb.XGBRegressor()
model_path = "house_price_xgb_model.json"
model_loaded = False

try:
    if os.path.exists(model_path):
        model.load_model(model_path)
        model_loaded = True
        print(f"Loaded XGBoost model successfully from {model_path}")
    else:
        print(f"Model file '{model_path}' not found. API will use fallback estimation formula.")
except Exception as e:
    print(f"Error loading XGBoost model: {e}. API will use fallback estimation formula.")


# 3. Task Celery Worker Utama
@celery_app.task(name="predict_task")
def celery_predict_task(data_input: dict):
    """
    Menjalankan proses inferensi ML XGBoost atau fallback formula di background via Celery.
    """
    print(f"[Worker] Menerima data input: {data_input}")

    # Tampung dictionary hasil dari fungsi prediksi()
    hasil = prediksi(data_input)
    
    # Susun objek result untuk dikembalikan ke Celery backend (sertakan detail parameter)
    result = {
        "status": "success",
        "estimated_price": hasil["estimated_price"],
        "currency": "USD",
        "sqft_living": hasil["sqft_living"],
        "bedrooms": hasil["bedrooms"],
        "bathrooms": hasil["bathrooms"],
        "view": hasil["view"],
        "waterfront": hasil["waterfront"],
        "input_processed": data_input
    }

    print("[Worker] Pemrosesan prediksi selesai!")
    return result


# 4. Logika Inferensi Prediksi
def prediksi(data: dict):
    if model_loaded:
        try:
            input_data = [[
                data.get("sqft_living", 0),
                data.get("bedrooms", 0),
                data.get("bathrooms", 0),
                data.get("view", 0),
                data.get("waterfront", 0),
            ]]
            log_prediksi = model.predict(input_data)
            # Karena model dilatih dengan log(price), kita kembalikan dengan expm1
            harga_asli = np.expm1(log_prediksi[0])
            estimated = float(harga_asli)
        except Exception as e:
            print(f"Inference error: {e}. Falling back to formula.")
            estimated = run_fallback_formula(data)
    else:
        estimated = run_fallback_formula(data)

    return {
        "estimated_price": round(estimated, -2), # Bulatkan ke ratusan terdekat
        "sqft_living": data.get("sqft_living", 0),
        "bedrooms": data.get("bedrooms", 0),
        "bathrooms": data.get("bathrooms", 0),
        "view": data.get("view", 0),
        "waterfront": data.get("waterfront", 0)
    }


# 5. Logika Rumus Fallback
def run_fallback_formula(data: dict):
    sqft = data.get("sqft_living", 0)
    bedrooms = data.get("bedrooms", 0)
    bathrooms = data.get("bathrooms", 0)
    view = data.get("view", 0)
    waterfront = data.get("waterfront", 0)

    base_price = sqft * 265
    bed_value = bedrooms * 18000
    bath_value = bathrooms * 22000
    view_multiplier = 1 + (view * 0.08)
    waterfront_premium = 180000 if waterfront == 1 else 0
    
    estimated = (base_price + bed_value + bath_value + waterfront_premium) * view_multiplier
    return float(estimated)