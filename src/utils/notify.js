import { Notify } from 'quasar'

/**
 * Notifikasi global Kelaraga — posisi atas tengah, seluruh teks Bahasa Indonesia.
 * Jenis: success (berhasil), error (gagal), warning (peringatan), info (informasi).
 */
const VARIANTS = {
  success: { icon: 'check_circle', title: 'Berhasil', cls: 'kr-notify--success', iconColor: 'positive' },
  error: { icon: 'error', title: 'Gagal', cls: 'kr-notify--error', iconColor: 'negative' },
  warning: { icon: 'warning', title: 'Perhatian', cls: 'kr-notify--warning', iconColor: 'warning' },
  info: { icon: 'info', title: 'Informasi', cls: 'kr-notify--info', iconColor: 'info' }
}

function show(kind, message, caption) {
  const v = VARIANTS[kind]
  Notify.create({
    position: 'top',
    timeout: kind === 'error' ? 5200 : 3600,
    progress: false,
    icon: v.icon,
    iconColor: v.iconColor,
    classes: `kr-notify ${v.cls}`,
    message: message || v.title,
    caption,
    actions: [{ icon: 'close', color: 'grey-8', round: true, dense: true, size: 'sm' }]
  })
}

const STATUS_MESSAGES = {
  0: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
  400: 'Permintaan tidak valid.',
  401: 'Sesi Anda telah berakhir. Silakan login kembali.',
  403: 'Anda tidak memiliki izin untuk melakukan tindakan ini.',
  404: 'Data yang diminta tidak ditemukan.',
  409: 'Data bentrok dengan data yang sudah ada.',
  419: 'Sesi kedaluwarsa. Muat ulang halaman lalu coba lagi.',
  422: 'Data yang dikirim belum sesuai. Periksa kembali isian Anda.',
  429: 'Terlalu banyak percobaan. Mohon tunggu sebentar lalu coba lagi.',
  500: 'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.',
  503: 'Layanan sedang tidak tersedia. Silakan coba beberapa saat lagi.'
}

/** Ambil pesan Indonesia terbaik dari error Axios. */
export function messageFromError(err, fallback) {
  const res = err?.response
  if (!res) {
    return err?.code === 'ECONNABORTED'
      ? 'Permintaan melewati batas waktu. Silakan coba lagi.'
      : fallback || STATUS_MESSAGES[0]
  }

  const errors = res.data?.errors
  if (errors && typeof errors === 'object') {
    const first = Object.values(errors).flat()[0]
    if (first) return String(first)
  }

  if (res.data?.message && res.status < 500) return String(res.data.message)

  return fallback || STATUS_MESSAGES[res.status] || 'Terjadi kesalahan. Silakan coba lagi.'
}

export const notify = {
  success: (message, caption) => show('success', message, caption),
  warning: (message, caption) => show('warning', message, caption),
  info: (message, caption) => show('info', message, caption),
  /**
   * notify.error('Pesan teks')  atau  notify.error(err, 'Pesan cadangan')
   * Error Axios yang sudah ditampilkan oleh interceptor global tidak ditampilkan dua kali.
   */
  error: (messageOrError, fallback) => {
    if (typeof messageOrError === 'string') return show('error', messageOrError)
    if (messageOrError?.notified) return
    show('error', messageFromError(messageOrError, fallback))
  }
}

// Cegah notifikasi identik muncul berulang dalam waktu singkat
const recent = new Map()
export function notifyErrorOnce(err) {
  const message = messageFromError(err)
  const now = Date.now()
  if (recent.get(message) && now - recent.get(message) < 1800) {
    err.notified = true
    return message
  }
  recent.set(message, now)
  show('error', message)
  err.notified = true
  return message
}

export default notify
