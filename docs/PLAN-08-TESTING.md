# PLAN-08-TESTING: Pengujian Otomatis & Demo Seeder

## 1. Tujuan
Memastikan keandalan sistem melalui automated tests untuk seluruh alur kritis dan data demo realistis yang membuktikan sifat sport-agnostic Core System.

## 2. Demo Seeder (`DatabaseSeeder`)
- **Platform Super Admin**: `superadmin@kelaraga.test`
- **Business A ("Arena Sehat Sentosa")** — 2 Branch (`Pusat`, `Timur`):
  - Sports: **Gym**, **Badminton**
  - Services: Regular Gym Pass, Personal Training, Sewa Lapangan Badminton
  - Resources: Area Fitness Utama, Court A, Court B
  - Packages: Membership Gym Bulanan (durasi), Paket 10 Sesi Badminton (sesi)
- **Business B ("Padel & Senam Harmoni")** — 1 Branch (`Utama`):
  - Sports: **Padel**, **Studio Senam**
  - Services: Sewa Lapangan Padel, Kelas Senam Aerobik, Kelas Zumba
  - Resources: Padel Court 1, Padel Court 2, Studio Harmoni
  - Packages: Paket 8x Kelas Senam
- **Customer Multi-Business**: Satu akun user (`budi@kelaraga.test`) yang terdaftar sebagai customer di Business A dan Business B, lengkap dengan sampel check-in, booking, membership, service usage, dan transaksi.

## 3. Skenario Automated Tests (PHPUnit / Laravel Feature Tests)
1. `AuthenticationTest`: Register, login, token validation, logout.
2. `MultiTenantIsolationTest`: Business isolation, branch isolation, cross-business customer access dengan 1 akun user.
3. `QrCheckInTest`: Customer QR scan by staff (`staff_scan`), Branch QR scan by customer (`customer_scan`), duplicate check-in prevention, QR rotation & revocation.
4. `BookingConflictTest`: Pencegahan double booking pada resource dan rentang waktu yang sama.
5. `MembershipUsageTest`: Pemakaian sesi membership dan pencatatan histori `membership_usages`.
6. `TransactionPaymentTest`: Pembuatan transaksi, multi-payment, validasi nominal, refund, dan konsistensi database.
7. `SportCategoryReportTest`: Verifikasi laporan per kategori olahraga (Gym vs Badminton) dan `All Sports`, serta pemisahan check-in *Unassigned Sport*.

## 4. Definition of Done
- Seluruh test lulus (`php artisan test`).
- Frontend Quasar JS PWA build berhasil (`npx quasar build -m pwa`).
- Dokumentasi instalasi & penggunaan lengkap di `README.md`.
