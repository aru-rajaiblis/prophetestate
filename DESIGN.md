# 🎨 Technical & Visual Design Specification (DESIGN.md) — ProphetEstate
> **Master Design System & Technical Architecture Guide**  
> *Dokumen ini mengatur arsitektur komponen frontend, status visual UI, diagram alur data asinkron Redis+Celery, serta konvensi desain yang digunakan pada aplikasi ProphetEstate.*

---

## 1. Diagram Alur Data & State Machine

```mermaid
sequenceDiagram
    autonumber
    actor User as Pengguna (Browser)
    participant UI as PricePredictor / History Page
    participant Hook as useTaskPoller Hook
    participant Service as taskApi.js
    participant API as FastAPI Backend (main.py)
    participant Queue as Redis Broker
    participant Worker as Celery Worker (worker.py)

    User->>UI: Submit Form Prediksi Rumah
    UI->>Service: createAsyncTask(formData)
    alt Backend Aktif
        Service->>API: POST /api/v1/predict/async
        API->>Queue: Push Job (delay)
        API-->>Service: Return 202 (task_id, status: "QUEUED")
    else Backend Offline (Fallback Engine)
        Service-->>Service: Generate Mock task_id & Simulasikan Progress
    end
    Service-->>UI: Return task_id
    UI->>Hook: startPolling(task_id)

    loop Polling Interval (1.5 Detik)
        Hook->>Service: getTaskStatus(task_id)
        alt Backend Aktif
            Service->>API: GET /api/v1/tasks/{task_id}
            API-->>Service: Status: PROCESSING / SUCCESS (Progress & Result)
        else Fallback Engine
            Service-->>Service: Increment Simulasi Progress (0% -> 50% -> 100%)
        end
        Service-->>Hook: Return Task State
        Hook->>UI: Trigger Re-render (Update Progress Bar / Render Card)
    end

    Worker->>Queue: Pop Job
    Worker->>Worker: Jalankan Inferensi XGBoost / Fallback Formula
    Worker->>Queue: Simpan Hasil Result (SUCCESS)

    Hook->>Service: getTaskStatus(task_id)
    Service-->>Hook: Status: SUCCESS (Result Payload)
    Hook->>UI: Stop Polling + Render PredictionResult Card
```

---

## 2. Status Visual & Token Desain UI (Tailwind CSS v4)

| Status Task | Kode Warna Tailwind CSS | Ikon Lucide | Perilaku Animasi |
| :--- | :--- | :--- | :--- |
| **`QUEUED` / `PENDING`** | `bg-amber-50 text-amber-700 border-amber-200` | `Clock` | Pulse halus (`animate-pulse`) |
| **`PROCESSING`** | `bg-blue-50 text-blue-700 border-blue-200` | `Loader2` | Spin berputar (`animate-spin`) |
| **`SUCCESS`** | `bg-emerald-50 text-emerald-700 border-emerald-200` | `CheckCircle2` | Static dengan ring highlight |
| **`FAILURE`** | `bg-rose-50 text-rose-700 border-rose-200` | `AlertTriangle` | Shake animation / Red alert |

---

## 3. Peta Struktur Berkas Proyek

```
E:\beken\
├── PRD.md                       # Master Product Specification
├── DESIGN.md                    # Master Technical & UI Design Document (File Ini)
├── README.md                    # Panduan Memulai, Architecture Setup & Troubleshooting
├── backend/                     # Direktori Backend (Python)
│   ├── main.py                  # Server API FastAPI ( CORS, router & AsyncResult )
│   ├── worker.py                # Celery worker task & inferensi XGBoost / fallback
│   ├── requirements.txt         # Dependensi Python ( numpy, xgboost, redis, celery, dll )
│   └── model/
│       └── train.py             # Script training model XGBoost
└── src/                         # Direktori Frontend (React + Vite)
    ├── api/
    │   └── taskApi.js           # API client Celery tasks & Fallback Engine
    ├── hooks/
    │   └── useTaskPoller.js     # Hook polling task asinkron
    ├── components/
    │   ├── Navbar.jsx           # Navigasi utama (React Router Link/NavLink)
    │   ├── TaskStatusBadge.jsx  # Badge visual status antrian
    │   ├── TaskTrackerCard.jsx  # Banner live progress task
    │   ├── PredictionResult.jsx # Card visual hasil harga & Model Parameters Used
    │   └── ViewRating.jsx       # Selector visual bintang rating view
    └── pages/
        ├── PricePredictor.jsx   # Form kalkulator prediksi utama (`/`)
        └── QueueHistory.jsx     # Dashboard riwayat antrian Celery (`/history`)
```
