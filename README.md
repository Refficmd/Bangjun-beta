# Bangjun Digital Hub

Platform pemesanan digital dan operasional untuk Kedai Bangjun (Samarinda). Tim A26-CS167, Program Asah 2026 oleh Dicoding didukung GoTo.
Pelanggan scan QR di meja, memesan lewat ponsel, melacak status pesanan secara langsung, dan kasir/dapur memproses antrean melalui dasbor terpisah antara verifikasi pembayaran dan produksi.

```
bangjun-digital-hub/
├── backend/              Express + PostgreSQL + Joi + JWT (REST API di /api/v1)
├── frontend/             React + Vite + Tailwind CSS + Axios (landing, pemesanan, pelacakan, dasbor staf)
├── docs/team-handover/   Daftar tugas pendukung terukur untuk FS 2 & FS 3
└── README.md
```

## Menjalankan di Lokal

Dibutuhkan **Node.js 20+** dan **PostgreSQL** (lokal atau Neon).

### 1. Backend (port 3000)
```bash
cd backend
npm install
cp .env.example .env          # isi DATABASE_URL, JWT_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD
npm run db:init               # membuat skema tabel & menerapkan migrasi aman
npm run db:seed               # mengisi menu asli Kedai Bangjun dan akun admin
npm run dev
```

### 2. Frontend (port 5173)
```bash
cd frontend
npm install
cp .env.example .env          # VITE_API_URL=http://localhost:3000/api/v1
npm run dev
```

- Halaman pemesanan (simulasi QR Meja 7): `http://localhost:5173/?meja=7#pesan`
- Pelacakan status pesanan pelanggan: `http://localhost:5173/#lacak/<trackingToken>`
- Dasbor staf (kasir, dapur, pemilik): `http://localhost:5173/#admin`

## Pengujian (Testing)

### Backend
Gunakan database PostgreSQL khusus tes (nama database wajib mengandung kata `test`, jangan gunakan database produksi):
```bash
cd backend
# Windows PowerShell:
$env:TEST_DATABASE_URL="postgresql://user:pass@localhost:5432/bangjun_test"
npm test
```

### Frontend
```bash
cd frontend
npm run build
```

## Deploy
| Bagian | Layanan | Catatan |
|---|---|---|
| Database | Neon / PostgreSQL | Salin connection string ke `DATABASE_URL`, jalankan `npm run db:migrate` dan `npm run db:seed` |
| Backend | Render | Isi semua variabel dari `backend/.env.example`. Isi `CORS_ORIGINS` dengan alamat frontend |
| Frontend | Netlify | Build `npm run build`, publish `dist`, isi `VITE_API_URL` dengan alamat backend |

Free tier Render dapat tidur saat tidak ada trafik. Buka `/api/v1/health` beberapa menit sebelum demo/UAT.

## Integrasi Tim Lain (Gen AI & Data Science)
Dokumentasi kontrak API lengkap untuk layanan **Gen AI** (`/chat`) dan **Data Science** (`/reports/daily-sales`, `/forecast`) tersedia di [backend/README.md](backend/README.md). Kedua layanan dihubungkan melalui `GENAI_API_URL` dan `DS_API_URL`. Jika layanan eksternal sedang tidak aktif, fitur pemesanan, pelacakan, kasir, dan laporan omzet tetap berjalan normal.

## Keamanan & Environment
`.env` berisi kunci rahasia dan sudah masuk `.gitignore` di tiap folder. Jangan pernah melakukan commit file `.env` atau menuliskan API key asli di repositori.
