# AGENTS.md — Pedoman Frontend Kelaraga (`front.kelaraga`)

Dokumen ini adalah pedoman **khusus frontend** untuk **Kelaraga** (*Kelola Arena Olahraga*). Berlaku untuk seluruh Agent AI dan developer saat mengerjakan `front.kelaraga`.

---

## 1. Technology Stack Frontend

- **Quasar Framework + Vue 3 (Composition API)** dengan **JavaScript murni (`.js` & `.vue`)**, Node.js `>= 22.22.0` (atau v24 LTS).
  - **DILARANG** menggunakan TypeScript (`.ts` atau `<script lang="ts">`).
  - **DILARANG** menggunakan framework UI selain Quasar.
- Pinia (state), Vue Router (`history` mode tanpa `#`), Axios (HTTP), Quasar PWA Mode (`quasar dev -m pwa` / `quasar build -m pwa`, `skipWaiting` & `clientsClaim` aktif).
- Environment: `.env.local` (`VITE_API_URL=/api` untuk dev proxy) dan `.env.production` (`QCLI_API_URL=...` dibaca otomatis saat `ctx.prod` di `quasar.config.js`).
- Thermal Printer: ESC/POS 58mm & 80mm via Web Bluetooth API + fallback (Print Preview / Browser Print), mendukung logo profil usaha & footer multi-baris.
- Konsistensi UI: gunakan `src/components/shared/ActionMenu.vue` (menu 3 titik; pojok kanan atas pada kartu mode HP), `PosCashierDialog.vue` full-screen di HP dengan bar keranjang di bawah, dan `CheckInScanner.vue` dengan dialog Tagihan Reservasi (termasuk opsi pakai paket aktif) serta redirect otomatis ke kasir (`/admin/transactions?open_pos=1`) untuk check-in tanpa paket dan tanpa reservasi.

---

## 1.1 Dokumen Perencanaan Frontend (`docs/`)

- `docs/PLAN-00-FOUNDATION.md` — Fondasi & struktur proyek
- `docs/PLAN-04-QR-CHECKIN.md` — Alur Dual QR Check-in
- `docs/PLAN-06-CUSTOMER-PWA.md` — Antarmuka Customer PWA
- `docs/PLAN-07-PRINTER.md` — Integrasi Thermal Printer ESC/POS
- `docs/PLAN-08-TESTING.md` — Checklist pengujian & Definition of Done

---

## 2. Struktur Folder Wajib (`front.kelaraga/src/`)

Setiap menu/halaman memiliki folder tersendiri dengan `IndexPage.vue` sebagai entry point dan `comp/` untuk komponen khusus halaman:

```text
front.kelaraga/src/
├── pages/
│   ├── auth/
│   ├── dashboard/
│   │   ├── IndexPage.vue
│   │   └── comp/
│   ├── businesses/
│   ├── customers/
│   ├── check-in/
│   ├── services/
│   ├── resources/
│   ├── packages/
│   ├── memberships/
│   ├── bookings/
│   ├── transactions/
│   ├── staff/
│   ├── reports/
│   ├── settings/
│   └── customer-app/       # Halaman khusus Customer PWA (QR Saya, Scan QR, Layanan, Booking, Riwayat)
├── components/
│   └── shared/             # Komponen reusable lintas halaman
├── layouts/
├── stores/
├── services/               # Axios API services & Printer ESC/POS service
├── composables/
├── router/
├── boot/
├── css/
└── assets/
```

---

## 3. Aturan UI/UX & Tema Warna (White & Lime Green)

- **Light Mode Default** dengan tema **Putih & Hijau Lime**, font **Poppins**:
  - Primary background: `#F6F8F4`
  - Secondary background / Surface: `#FFFFFF`
  - Elevated surface: `#F0F9DC`
  - Primary button / Charcoal: `#181A17`
  - Primary accent (Lime): `#B8F200` (Deep accent `#4D8B00`)
  - Text primary: `#181A17`
  - Text secondary: `#6B7280`
  - Success: `#16A34A` | Danger: `#DC2626` | Warning: `#D97706`
- **Mobile-First & Responsive**: mendukung desktop besar, laptop, tablet, smartphone, hingga smartphone layar sangat kecil tanpa horizontal overflow. Tabel desktop beradaptasi menjadi card/list pada layar kecil.

---

## 4. Project Skills (`.agents/skills/`) — WAJIB untuk Frontend

Setiap perubahan UI/UX dan animasi **WAJIB** mengikuti pedoman skill yang terpasang di dalam proyek frontend:

- `.agents/skills/impeccable/SKILL.md` (craft floor, layout, spacing, typography, states)
- `.agents/skills/apple-design/SKILL.md` (fluid spring motion, tactile feedback)

Skill ini hanya digunakan untuk `front.kelaraga`.

---

## 5. Integrasi API

- Semua panggilan API lewat Axios service di `src/services/`.
- Autentikasi memakai token Laravel Sanctum; token disimpan dan dilampirkan pada request.
- **DILARANG** mempercayakan isolasi tenant ke frontend. `business_id`/`customer_id` wajib tetap divalidasi backend.

---

## 6. Thermal Printer

- ESC/POS 58mm & 80mm, implementasi di `src/services/` dengan Web Bluetooth API.
- Wajib menyediakan fallback: Print Preview / Browser Print / Serial/USB adapter abstraction.

---

## 7. Indeks Dokumen Perencanaan (Relevan Frontend)

- [PLAN-06-CUSTOMER-PWA.md](../docs/PLAN-06-CUSTOMER-PWA.md) — Antarmuka Customer PWA
- [PLAN-07-PRINTER.md](../docs/PLAN-07-PRINTER.md) — Integrasi Bluetooth Thermal Printer ESC/POS 58mm/80mm
- [PLAN-08-TESTING.md](../docs/PLAN-08-TESTING.md) — Strategi pengujian otomatis, seeder demo, & Definition of Done
