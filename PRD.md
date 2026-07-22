# 📄 Product Requirement Document (PRD) — ProphetEstate
> **Master Project Specification & Session Context Guide**  
> *Dokumen ini merupakan sumber kebenaran (Source of Truth) utama untuk proyek ProphetEstate. Setiap sesi baru AI Agent wajib membaca dokumen ini terlebih dahulu untuk memahami konteks, batasan peran, arsitektur, dan status proyek.*

---

## 1. Visi Proyek & Identitas System

**ProphetEstate** adalah aplikasi pemodelan & estimasi harga real estat berbasis Machine Learning (**XGBoost**) dengan antarmuka web modern (**React 19 + Vite + Tailwind CSS v4**). Pemrosesan inferensi disalurkan melalui arsitektur **Asynchronous Task Queue** menggunakan **FastAPI**, **Redis** (message broker), dan **Celery** (task worker) untuk mencegah *server overload* dan *blocking request*.

---

## 2. Pembagian Peran & Scope Kolaborasi

| Entitas | Peran | Tanggung Jawab Utama | Batasan & Scope |
| :--- | :--- | :--- | :--- |
| **USER** | **Backend Developer** | 1. Infrastruktur Redis broker & server FastAPI.<br>2. Pembuatan Celery worker task (`backend/worker.py`).<br>3. Penyediaan endpoint asinkron (`POST /api/v1/predict/async`, `GET /api/v1/tasks/{task_id}`).<br>4. Pengelolaan model ML XGBoost (`house_price_xgb_model.json`). | Tidak mengedit komponen UI di `src/` kecuali konfigurasi global jika diperlukan. |
| **AI AGENT** | **Frontend Developer** | 1. Antarmuka UI/UX (React 19, Tailwind CSS v4, Lucide Icons).<br>2. Logika polling antrian real-time (`src/hooks/useTaskPoller.js`).<br>3. Pengelolaan halaman utama & halaman riwayat antrian (`/history`).<br>4. Sistem *Mock Queue Fallback Engine* untuk pengujian lokal saat backend offline. | Tidak mengubah logika internal backend tanpa instruksi spesifik. |

---

## 3. Peta Navigasi & Routing Aplikasi

- **` / ` (Price Predictor Page)**: Form kalkulator parameter rumah (sqft, bedrooms, bathrooms, view, waterfront), banner live progress antrian Celery (`TaskTrackerCard`), dan panel hasil estimasi (`PredictionResult`).
- **` /history ` (Queue History Page)**: Halaman khusus dashboard audit log seluruh riwayat task antrian Celery dengan fitur **Search Bar** dan **Filter Status** (`ALL`, `SUCCESS`, `PROCESSING`, `FAILURE`).

---

## 4. Persyaratan Fitur (Product Features)

### 4.1 Eksekusi Asinkron (Celery Queue Pipeline)
- Submit form prediksi dikirim sebagai **Celery Async Task** (`POST /api/v1/predict/async`), mengembalikan `task_id` untuk diproses worker di background.

### 4.2 Tracking Task Real-Time (Live Job Tracker)
- Banner animasi progress memperbarui persentase pemrosesan task real-time.
- Polling otomatis ke `GET /api/v1/tasks/{task_id}` setiap 1.5 detik.
- Menghentikan polling secara otomatis saat status mencapai `SUCCESS` atau `FAILURE`.
- **Page Visibility Optimization**: Polling di-pause saat pengguna berpindah tab browser demi efisiensi resource.

### 4.3 Dashboard Riwayat Antrian (`/history`)
- Halaman terpisah lengkap dengan fitur pencarian dan filter status.
- Kartu transaksi menampilkan ID task, timestamp, parameter input rumah, badge status, dan harga hasil estimasi.
- **Local Persistence**: Menyimpan riwayat task di `localStorage` agar tidak hilang saat halaman di-refresh.

### 4.4 Resiliensi & Fallback System
- Apabila backend FastAPI belum menyala atau offline, `src/api/taskApi.js` secara transparan mensimulasikan antrian Celery (delay 3-5 detik dengan progress bertahap) agar UI tetap dapat diuji secara visual.

---

## 5. Kontrak API (API Specifications)

### 5.1 Create Async Task
- **Request**: `POST /api/v1/predict/async` (atau `/api/predict`)
  ```json
  {
    "sqft_living": 2000,
    "bedrooms": 3,
    "bathrooms": 2.5,
    "view": 2,
    "waterfront": 0
  }
  ```
- **Response (202 Accepted)**:
  ```json
  {
    "message": "Task Berhasil Masuk Ke Antrean",
    "task_id": "task_abc123xyz",
    "status": "QUEUED",
    "status_check_url": "/status/task_abc123xyz"
  }
  ```

### 5.2 Poll Task Status
- **Request**: `GET /api/v1/tasks/{task_id}` (atau `/status/{task_id}`)
- **Response (Processing)**:
  ```json
  {
    "task_id": "task_abc123xyz",
    "status": "PROCESSING",
    "progress": 50,
    "result": null
  }
  ```
- **Response (Success)**:
  ```json
  {
    "task_id": "task_abc123xyz",
    "status": "SUCCESS",
    "progress": 100,
    "result": {
      "status": "success",
      "estimated_price": 485000,
      "currency": "USD",
      "sqft_living": 2000,
      "bedrooms": 3,
      "bathrooms": 2.5,
      "view": 2,
      "waterfront": 0,
      "input_processed": { ... }
    }
  }
  ```
