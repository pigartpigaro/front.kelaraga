# PLAN-06-CUSTOMER-PWA: Frontend Quasar JS PWA & UI/UX Dark Maroon

## 1. Tujuan
Membangun antarmuka web & mobile-first PWA menggunakan Quasar Framework (Vue 3 Composition API, **JavaScript murni**) dengan tema **Dark Maroon** untuk operasional Staff/Admin dan Customer App.

## 2. Arsitektur Frontend (Wajib JavaScript `.js` & `.vue`)
- **Zero TypeScript**: seluruh file menggunakan `.js` dan `<script setup>` (tanpa `lang="ts"`).
- **Struktur Halaman**: setiap halaman di `src/pages/<nama-halaman>/` memiliki `IndexPage.vue` dan sub-komponen khusus halaman di `comp/`.
- **State Management**: Pinia (`stores/auth.js`, `stores/business.js`, `stores/printer.js`, `stores/ui.js`).
- **API Client**: Axios (`boot/axios.js` + `services/*.service.js`) dengan interceptor otomatis untuk Bearer token, `X-Business-Id`, dan `X-Branch-Id`.

## 3. Desain Sistem Dark Maroon
- Background utama `#170608`, sekunder `#26090D`, surface `#350D13`, elevated `#451018`.
- Aksen utama Kuning Kunyit `#E6A800`, aksen sekunder `#F2C14E`.
- Teks utama `#F8F4F0`, teks sekunder `#B8A5A5`.
- Responsif:
  - Desktop/Laptop: Sidebar navigasi kiri + topbar pemilih Business/Branch.
  - Tablet/Smartphone (termasuk layar sempit 320px–360px): Drawer adaptif + Bottom Navigation untuk fitur utama, tabel berubah menjadi card list di mobile, tanpa horizontal overflow.

## 4. Fitur Customer App (PWA)
- Registrasi & Login akun global.
- Tampilan **Customer QR Code** pribadi (tetap bisa diakses lintas business).
- **Scan Business QR** menggunakan kamera (`html5-qrcode` / WebRTC + input manual token fallback).
- Daftar business yang diikuti, layanan per business, buat booking, cek membership aktif, riwayat check-in, riwayat service usage, riwayat transaksi, dan notifikasi.
- Installable PWA (`manifest.json`, service worker Workbox aman tanpa cache data sensitif finansial/check-in offline).

## 5. Acceptance Criteria
- `quasar build -m pwa` sukses tanpa error.
- Tidak ada file `.ts` di seluruh folder `front.kelaraga/`.
- Semua halaman memiliki `IndexPage.vue` dan komponen terpisah di `comp/`.
- Tampilan nyaman di desktop dan mobile sempit tanpa horizontal scroll.
