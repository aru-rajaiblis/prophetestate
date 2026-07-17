# 🔮 ProphetEstate — House Price Predictor & Manager

ProphetEstate adalah aplikasi web modern, bersih, dan minimalis untuk estimasi harga properti real estat yang ditenagai oleh **React 19 (Vite + Tailwind CSS v4)** di sisi frontend, dan **FastAPI + XGBoost** di sisi backend.

---

## 📂 Struktur Proyek

```
D:\beken\
├── backend/
│   ├── main.py              # Server API FastAPI ( CORS & inferensi XGBoost )
│   ├── requirements.txt     # Dependensi Python ( numpy, xgboost, fastapi, dll )
│   ├── README.md            # Dokumentasi detail setup backend
│   └── model/
│       └── train.py         # Script training model dengan synthetic data
├── src/
│   ├── api/
│   │   └── mockApi.js       # Client API frontend ( dengan fetch & fallback offline )
│   ├── components/
│   │   ├── Navbar.jsx       # Header navigasi minimalis
│   │   ├── PredictionResult.jsx # Panel animasi hasil estimasi harga
│   │   └── ViewRating.jsx   # Input visual 4-bintang kualitas view
│   ├── pages/
│   │   └── PricePredictor.jsx # Form kalkulator parameter input utama
│   ├── App.jsx              # Layout shell utama
│   ├── index.css            # Custom theme token & Google Font (Plus Jakarta Sans)
│   └── main.jsx             # Entrypoint React
├── package.json             # Dependensi frontend
└── README.md                # Panduan utama ini
```

---

## 🚀 Panduan Menjalankan Aplikasi

Ikuti panduan berikut untuk menjalankan frontend dan backend secara lokal.

### 1. Menjalankan Backend (Python + FastAPI)

Buka terminal baru, lalu jalankan perintah berikut:

```powershell
# 1. Masuk ke direktori backend
cd D:\beken\backend

# 2. Buat virtual environment ( jika belum ada )
python -m venv venv

# 3. Aktifkan virtual environment
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# macOS/Linux:
source venv/bin/activate

# 4. Install seluruh library yang dibutuhkan
pip install -r requirements.txt

# 5. Jalankan server FastAPI
python -m uvicorn main:app --reload --port 8000
```
API server Anda sekarang aktif di [http://localhost:8000](http://localhost:8000). Anda juga bisa mengakses dokumentasi API interaktif (Swagger UI) di [http://localhost:8000/docs](http://localhost:8000/docs).

---

### 2. Menjalankan Frontend (React + Vite)

Buka terminal baru lainnya, lalu jalankan perintah berikut:

```bash
# 1. Pastikan berada di root direktori (D:\beken)
cd D:\beken

# 2. Install library frontend ( jika baru pertama kali clone )
npm install

# 3. Jalankan server development Vite
npm run dev
```
Buka browser dan buka [http://localhost:5173](http://localhost:5173).

---

## 🛠️ Tips & Troubleshooting

### Mengatasi `Import "xgboost" could not be resolved` di VS Code
Jika library sudah diinstall di `venv` namun masih bergaris merah di VS Code, ubah interpreter Python Anda:
1. Tekan `Ctrl + Shift + P` -> pilih **`Python: Select Interpreter`**.
2. Pilih Python interpreter yang berada di dalam folder `venv` proyek Anda (`D:\beken\backend\venv\Scripts\python.exe`).
3. Reload window VS Code dengan cara buka `Ctrl + Shift + P` -> ketik **`Developer: Reload Window`**.

### Menghindari Bentrokan Path Uvicorn Global di Windows
Selalu gunakan awalan `python -m` saat menjalankan uvicorn di Windows PowerShell agar interpreter lokal di dalam venv Anda yang dijalankan secara prioritas:
```powershell
python -m uvicorn main:app --reload --port 8000
```
