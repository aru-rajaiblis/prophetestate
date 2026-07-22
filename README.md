# 🔮 ProphetEstate — House Price Predictor & Async Job Queue Pipeline

**ProphetEstate** adalah aplikasi web modern dan bersih untuk estimasi harga properti real estat yang ditenagai oleh **React 19 (Vite + Tailwind CSS v4)** di sisi frontend, dan **FastAPI + XGBoost + Redis + Celery** di sisi backend.

Aplikasi ini menggunakan arsitektur **Asynchronous Task Queue** untuk menangani inferensi Machine Learning berbasis antrian asinkron, mencegah server *timeout* dan *blocking requests* pada traffic tinggi.

---

## 📂 Struktur Proyek

```
E:\beken\
├── PRD.md                       # Dokumentasi Spesifikasi Produk & Protokol Sesi
├── DESIGN.md                    # Dokumentasi Desain Teknis & Diagram Alur Data
├── README.md                    # Panduan Utama Setup & Memulai Aplikasi
├── backend/
│   ├── main.py                  # Server API FastAPI ( CORS, Router & Status Endpoints )
│   ├── worker.py                # Worker Task Celery ( Inferensi XGBoost & Fallback Formula )
│   ├── requirements.txt         # Dependensi Backend ( FastAPI, Redis, Celery, XGBoost, dll )
│   └── house_price_xgb_model.json # File Bobot Model XGBoost
└── src/
    ├── api/
    │   └── taskApi.js           # Client API Celery & Mock Queue Engine Fallback
    ├── hooks/
    │   └── useTaskPoller.js     # Custom Hook Polling Task Status Real-Time
    ├── components/
    │   ├── Navbar.jsx           # Header Navigasi (React Router Link/NavLink)
    │   ├── TaskStatusBadge.jsx  # Badge Indikator Status Antrian
    │   ├── TaskTrackerCard.jsx  # Banner Progress Bar Real-Time
    │   └── PredictionResult.jsx # Card Visual Hasil Harga & Parameter Model Used
    └── pages/
        ├── PricePredictor.jsx   # Form Utama Kalkulator Prediksi (`/`)
        └── QueueHistory.jsx     # Dashboard Riwayat Antrian Celery (`/history`)
```

---

## 🚀 Panduan Menjalankan Aplikasi

Ikuti langkah-langkah berikut untuk menjalankan seluruh stack lokal (Redis, Celery Worker, FastAPI, dan React Frontend).

### 1. Jalankan Redis Broker (Message Queue)

Pastikan Redis server aktif di port default `localhost:6379`.

Jika menggunakan Docker:
```powershell
docker run -d -p 6379:6379 redis
```

---

### 2. Menjalankan Backend (Python + FastAPI + Celery)

Buka terminal baru, masuk ke direktori `backend`, dan siapkan virtual environment:

```powershell
# 1. Masuk ke direktori backend
cd E:\beken\backend

# 2. Buat virtual environment (jika belum ada)
python -m venv venv

# 3. Aktifkan virtual environment
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# macOS/Linux:
source venv/bin/activate

# 4. Install seluruh dependensi backend
python -m pip install -r requirements.txt
```

#### Jalankan Celery Worker (Terminal 1 Backend):
```powershell
# Jalankan Celery worker task di background
celery -A worker.celery_app worker --loglevel=info -P solo
```

#### Jalankan FastAPI Server (Terminal 2 Backend):
```powershell
# Jalankan server API uvicorn
python -m uvicorn main:app --reload --port 8000
```
 API server aktif di [http://localhost:8000](http://localhost:8000). Swagger UI dokumentasi API dapat diakses di [http://localhost:8000/docs](http://localhost:8000/docs).

---

### 3. Menjalankan Frontend (React + Vite)

Buka terminal baru di root proyek (`E:\beken`), lalu jalankan perintah berikut:

```powershell
# 1. Pastikan berada di root direktori
cd E:\beken

# 2. Install paket frontend (jika baru clone)
npm install

# 3. Jalankan server development Vite
npm run dev
```
 Buka browser dan buka [http://localhost:5173](http://localhost:5173).

---

## 🛠️ Tips & Troubleshooting Windows

### Menjalankan Celery Worker di Windows
Di sistem operasi Windows, gunakan flag `-P solo` atau `-P gevent` saat memanggil Celery agar worker multiprocessing berjalan stabil tanpa bentrokan OS signal:
```powershell
celery -A worker.celery_app worker --loglevel=info -P solo
```

### Virtual Environment Drive Path Fix
Jika memindahkan lokasi folder proyek antar-drive (misal dari `D:\` ke `E:\`), selalu hapus folder `venv` lama dan buat ulang dengan `python -m venv venv` agar path interpreter Python diupdate dengan benar.
