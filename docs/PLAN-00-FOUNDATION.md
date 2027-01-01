# PLAN-00-FOUNDATION: Fondasi Sistem & Struktur Proyek

## 1. Tujuan
Membangun fondasi arsitektur SaaS **Kelaraga** (*Kelola Arena Olahraga*) yang generik, sport-agnostic, modular, dan siap dikembangkan oleh banyak developer maupun agent.

## 2. Ruang Lingkup
- Setup monorepo workspace (`api.kelaraga/`, `front.kelaraga/`, `docs/`, `docker-compose.yml`).
- Konfigurasi Laravel API-first dengan struktur modular `app/Modules/*` dan `app/Shared/*`.
- Konfigurasi Quasar Framework (Vue 3 Composition API, **JavaScript murni**, Pinia, Vue Router, Axios, PWA mode).
- Standarisasi format API response, error handling, dan environment variables.

## 3. Struktur Folder Proyek
```text
Kelaraga-app/
├── AGENTS.md
├── docker-compose.yml
├── docs/
│   ├── PLAN-00-FOUNDATION.md
│   ├── PLAN-01-DATABASE.md
│   ├── PLAN-02-AUTHENTICATION.md
│   ├── PLAN-03-MULTI-TENANT.md
│   ├── PLAN-04-QR-CHECKIN.md
│   ├── PLAN-05-CORE-MODULES.md
│   ├── PLAN-06-CUSTOMER-PWA.md
│   ├── PLAN-07-PRINTER.md
│   └── PLAN-08-TESTING.md
├── api.kelaraga/             # Laravel 13 REST API
│   ├── app/
│   │   ├── Modules/
│   │   └── Shared/
│   ├── database/
│   ├── routes/api.php
│   └── tests/
└── front.kelaraga/           # Quasar Vue 3 JS PWA
    ├── src/
    │   ├── pages/<module>/IndexPage.vue & comp/
    │   ├── components/shared/
    │   ├── layouts/
    │   ├── stores/
    │   ├── services/
    │   ├── composables/
    │   ├── router/
    │   ├── boot/
    │   └── css/
    └── quasar.config.js
```

## 4. Tahapan Implementasi
1. Inisialisasi proyek Laravel di `api.kelaraga/` dan instalasi Laravel Sanctum.
2. Konfigurasi PSR-4 untuk `App\Modules\` dan `App\Shared\`.
3. Buat `ApiResponse` helper/trait untuk standardisasi JSON response (`success`, `message`, `data`, `meta`).
4. Inisialisasi proyek Quasar (JavaScript, Pinia, Axios, ESLint, PWA) di `front.kelaraga/`.
5. Konfigurasi `docker-compose.yml` untuk MySQL 8 (dan Redis/phpMyAdmin opsional) agar siap dijalankan lokal.

## 5. Acceptance Criteria
- Backend Laravel berjalan (`php artisan serve` / test suite).
- Frontend Quasar berjalan (`quasar dev` / `quasar build -m pwa`).
- Tidak ada file TypeScript (`.ts`) di `front.kelaraga/`.
- Struktur folder sesuai standar pada `AGENTS.md`.

## 6. Log Progres
- [x] Perencanaan fondasi selesai.
- [x] Inisialisasi `api.kelaraga/` Laravel.
- [ ] Inisialisasi `front.kelaraga/` Quasar JS PWA.
- [ ] Setup `docker-compose.yml`.
