/**
 * Kamus label Bahasa Indonesia untuk nilai status/enum dari API.
 * Dipakai di template melalui $label('confirmed').
 */
const LABELS = {
  // status umum
  active: 'Aktif',
  inactive: 'Nonaktif',
  suspended: 'Ditangguhkan',
  cancelled: 'Dibatalkan',
  // booking
  pending: 'Menunggu',
  confirmed: 'Dikonfirmasi',
  completed: 'Selesai',
  no_show: 'Tidak Hadir',
  // transaksi
  paid: 'Lunas',
  partial: 'Sebagian',
  refunded: 'Dikembalikan',
  void: 'Dibatalkan',
  // membership
  expired: 'Kedaluwarsa',
  exhausted: 'Habis',
  // check-in
  checked_out: 'Sudah Keluar',
  customer_scan: 'Scan Mandiri',
  staff_scan: 'Scan Petugas',
  // resource
  available: 'Tersedia',
  maintenance: 'Perawatan',
  court: 'Lapangan',
  studio: 'Studio',
  gym_area: 'Area Gym',
  pool: 'Kolam',
  room: 'Ruangan',
  other: 'Lainnya',
  // layanan
  regular: 'Reguler',
  court_rental: 'Sewa Lapangan',
  class: 'Kelas',
  personal_training: 'Personal Training',
  facility_rental: 'Sewa Fasilitas',
  // paket
  duration: 'Masa Aktif',
  session: 'Paket Sesi',
  quota: 'Kuota',
  combo: 'Kombinasi',
  // pembayaran
  cash: 'Tunai',
  qris: 'QRIS',
  transfer: 'Transfer',
  card: 'Kartu',
  ewallet: 'E-Wallet',
  // produk F&B
  food: 'Makanan',
  beverage: 'Minuman',
  merchandise: 'Merchandise',
  // pengeluaran
  operational: 'Operasional',
  utilities: 'Listrik, Air & Internet',
  salary: 'Gaji & Komisi',
  supplies: 'Perlengkapan & Stok'
}

export function label(value) {
  if (value === null || value === undefined || value === '') return '-'
  return LABELS[value] || String(value)
}

export default LABELS
