# PLAN-04-QR-CHECKIN: Sistem Dual QR Code & Unified Check-In

## 1. Tujuan
Menyediakan dua metode check-in (Customer QR & Branch QR) yang bermuara pada satu mekanisme backend terpadu (`CheckInService`) dengan keamanan token acak, pencegahan duplikasi, dan audit log.

## 2. Dua Jenis QR Code
1. **Customer QR Code (`customer_qr_codes`)**:
   - Dimiliki setiap customer secara global (berlaku lintas business).
   - Menggunakan token acak kriptografis (`bin2hex(random_bytes(32))`) — tidak mengekspos `customer_id`.
   - Dapat dinonaktifkan dan diterbitkan ulang (`POST /api/customer/qr/regenerate`).
2. **Branch QR Code (`branch_qr_codes`)**:
   - Dimiliki setiap cabang (`business_branches`).
   - Menggunakan token acak kriptografis.
   - Dapat dinonaktifkan dan dirotasi oleh admin/manager (`POST /api/branches/{id}/qr/rotate`).

## 3. Unified Check-In Mechanism
Kedua alur memanggil `CheckInService::recordCheckIn(...)`:
- **Metode 1 (`customer_scan`)**: Customer memindai Branch QR via `POST /api/customer/check-in/scan-branch`. Backend mengidentifikasi `business_id` & `branch_id` dari token QR, mengambil `customer` dari user login, dan otomatis mendaftarkan `business_customers` jika belum bergabung (sesuai pengaturan business) atau memvalidasi status aktif.
- **Metode 2 (`staff_scan`)**: Staff memindai Customer QR via `POST /api/check-ins/scan-customer`. Backend memvalidasi `business_id` & `branch_id` dari `BusinessContext` staff, mencari customer dari token QR, lalu mencatat `verified_by = auth()->id()`.

## 4. Aturan Keamanan & Anti-Duplikasi
- Server timestamp (`now()`) sebagai sumber waktu resmi.
- Cek check-in aktif (`status = 'active'`) pada `(business_id, branch_id, customer_id)` dan cooldown period dari `businesses.checkin_settings` (default misalnya 60 menit) untuk mencegah double check-in tidak disengaja.
- Rate limiting (`throttle:30,1`) pada endpoint scan QR.
- Audit log (`activity_logs`) dicatat setiap check-in, check-out, dan rotasi QR.
- Check-in **tidak** otomatis mencatat `service_usages`.

## 5. Acceptance Criteria
- Kedua metode menghasilkan record identik di tabel `check_ins` dengan `check_in_method` masing-masing.
- Scan ulang dalam periode aktif/cooldown ditolak dengan HTTP 422 yang informatif.
- QR lama yang sudah dirotasi/direvoke tidak dapat digunakan lagi.
