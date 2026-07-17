import numpy as np
import xgboost as xgb
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

# Tambahkan CORS Middleware agar frontend React tidak diblokir browser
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
def prediksi(data: fiturRumah):
    if model_loaded:
        try:
            input_data = [[
                data.sqft_living,
                data.bedrooms,
                data.bathrooms,
                data.view,
                data.waterfront,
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
        "sqft_living": data.sqft_living,
        "bedrooms": data.bedrooms,
        "bathrooms": data.bathrooms,
        "view": data.view,
        "waterfront": data.waterfront
    }

def run_fallback_formula(data):
    base_price = data.sqft_living * 265
    bed_value = data.bedrooms * 18000
    bath_value = data.bathrooms * 22000
    view_multiplier = 1 + (data.view * 0.08)
    waterfront_premium = 180000 if data.waterfront == 1 else 0
    
    estimated = (base_price + bed_value + bath_value + waterfront_premium) * view_multiplier
    return float(estimated)