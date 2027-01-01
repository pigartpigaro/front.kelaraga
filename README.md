# Kelaraga Frontend PWA (`front.kelaraga`)

Frontend Progressive Web App (PWA) untuk platform **Kelaraga** (*Kelola Arena Olahraga*) — mencakup panel Admin/Owner/Staff, Super Admin, dan Customer App (`/app`).

## Tech Stack
- **Quasar Framework** + **Vue 3** (Composition API, JavaScript murni)
- **Pinia**, **Vue Router** (hash mode), **Axios**
- **Quasar PWA Mode** (`standalone` / `fullscreen`), Web Bluetooth **ESC/POS Thermal Printer** (58mm/80mm)
- Node.js **`>= 22.22.0`** (atau v24 LTS)

## Menjalankan di Lokal
1. Pastikan `.env.local` mengarah ke dev proxy:
   ```env
   VITE_API_URL=/api
   ```
2. Install & jalankan dev server (PWA mode):
   ```bash
   npm install
   npm run dev
   ```
3. Lint & build PWA:
   ```bash
   npm run lint:check
   npm run build
   ```

## Build & Deploy Production (GitHub Actions)
- File `.env.production` menentukan URL API production:
  ```env
  QCLI_API_URL=https://apikelaraga.udumbara.my.id/api
  ```
- [quasar.config.js](quasar.config.js) membaca `.env.production` otomatis saat `npm run build` (`ctx.prod`).
- Push ke branch `main` memicu workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml) untuk build `dist/pwa` dan mengunggah hasilnya ke server via `SSH_KEY`.

## Dokumentasi
- Pedoman & rule frontend: [AGENTS.md](AGENTS.md)
- Dokumen perencanaan: folder [docs/](docs/)
