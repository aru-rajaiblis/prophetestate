# ProphetEstate Backend — ML Prediction Microservice

A minimalist Python microservice powered by **FastAPI** and **scikit-learn** to perform real-time property value estimations.

---

## 📂 Directory Structure

```
backend/
├── main.py              # FastAPI application server and CORS configuration
├── requirements.txt     # Python package dependencies
├── README.md            # This documentation file
└── model/
    ├── train.py         # Script to generate synthetic data and train the model
    └── house_price_model.joblib # Saved scikit-learn model parameters (after training)
```

---

## 🚀 Getting Started

### 1. Set Up Virtual Environment

Open your terminal, navigate to the `backend/` directory, and run:

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Train the Machine Learning Model

Run the training script to generate synthetic house data and train the Linear Regression model:

```bash
python model/train.py
```
This saves the trained weights into `model/house_price_model.joblib`. If this file is missing, the API will automatically use a fallback rule-based algorithm to ensure the app doesn't crash.

### 3. Run the API Server

Start the local server using **Uvicorn**:

```bash
uvicorn main:app --reload --port 8000
```

The API will now be online at [http://localhost:8000](http://localhost:8000). You can visit the interactive docs at [http://localhost:8000/docs](http://localhost:8000/docs).

---

## 📡 API Endpoint

### `POST /api/predict`

Estimates the price of a property using the ML model.

#### Request Payload
```json
{
  "sqft_living": 2200,
  "bedrooms": 3,
  "bathrooms": 2.5,
  "view": 3,
  "waterfront": 0
}
```

#### Response Output
```json
{
  "estimated_price": 692700.0,
  "parameters": {
    "sqft_living": 2200,
    "bedrooms": 3,
    "bathrooms": 2.5,
    "view": 3,
    "waterfront": 0
  }
}
```
