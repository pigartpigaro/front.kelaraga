# PLAN-07-PRINTER: Bluetooth Thermal Printer (ESC/POS 58mm & 80mm)

## 1. Tujuan
Menyediakan layanan cetak struk transaksi, bukti pembayaran, dan bukti booking menggunakan thermal printer Bluetooth 58mm dan 80mm berbasis protokol ESC/POS dengan arsitektur adapter yang terpisah dari komponen UI.

## 2. Arsitektur Printer Service (`front.kelaraga/src/services/printer/`)
- `PrinterManager.js`: Facade utama yang mengelola koneksi aktif, status, ukuran kertas (`58mm` = 32 chars/line, `80mm` = 48 chars/line), reconnect, dan template cetak.
- `EscPosEncoder.js`: Pembangun byte command ESC/POS murni (init `ESC @`, align, bold, double size, feed, cut `GS V`, garis pemisah, format kolom kiri-kanan untuk item & nominal).
- **Adapters**:
  1. `WebBluetoothAdapter.js`: Menggunakan `navigator.bluetooth.requestDevice()` (GATT Service/Characteristic umum printer thermal seperti `000018f0-0000-1000-8000-00805f9b34fb`, dll., serta chunking MTU 20–100 bytes).
  2. `BrowserPrintFallbackAdapter.js`: Fallback otomatis ketika Web Bluetooth tidak tersedia (misal Safari iOS, Firefox, atau koneksi non-HTTPS) dengan merender struk 58mm/80mm siap cetak via `window.print()` / dialog preview.

## 3. Keterbatasan Browser & PWA (Didokumentasikan ke Pengguna)
- Web Bluetooth API hanya didukung pada browser berbasis Chromium (Chrome/Edge/Android Chrome) melalui HTTPS (atau `localhost`).
- Browser iOS Safari / Firefox tidak mendukung Web Bluetooth secara native; sistem otomatis menampilkan indikator kapabilitas perangkat dan mengaktifkan fallback cetak browser/preview.

## 4. Acceptance Criteria
- Halaman pengaturan printer mendukung pilih ukuran kertas (58mm/80mm), hubungkan Bluetooth, test print, reconnect, dan toggle template header/footer.
- Komponen transaksi memanggil `PrinterManager` tanpa mengandung logika ESC/POS.
