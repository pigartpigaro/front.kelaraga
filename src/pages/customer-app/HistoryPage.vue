<template>
  <q-page class="q-pa-md">
    <div class="text-h5 text-weight-bold q-mb-md">Riwayat Saya</div>

    <q-tabs
      v-model="tab"
      dense
      no-caps
      narrow-indicator
      :mobile-arrows="false"
      align="justify"
      active-color="primary"
      indicator-color="primary"
      class="q-mb-md bg-white rounded-borders kr-compact-tabs"
      style="border: 1px solid var(--kr-border)"
    >
      <q-tab name="checkins" label="Kedatangan" />
      <q-tab name="bookings" label="Reservasi" />
      <q-tab name="memberships" label="Member" />
      <q-tab name="transactions" label="Transaksi" />
    </q-tabs>

    <div v-if="loading" class="column items-center justify-center q-pa-xl">
      <q-spinner-dots color="primary" size="42px" />
      <div class="text-caption kr-text-secondary q-mt-sm">Memuat riwayat Anda...</div>
    </div>

    <q-tab-panels v-else v-model="tab" animated class="bg-transparent">
      <q-tab-panel name="checkins" class="q-pa-none">
        <div v-if="checkIns.length" class="row">
          <MobileCardItem
            v-for="c in checkIns"
            :key="c.id"
            :title="c.business?.name || '-'"
            :subtitle="`${c.branch?.name || '-'} • ${formatDateTime(c.checked_in_at)}`"
            :meta="$label(c.check_in_method)"
            :badge="{ label: $label(c.status), color: c.status === 'active' ? 'positive' : 'grey' }"
            @detail="openCheckInDetail(c)"
          />
        </div>
        <EmptyState v-else title="Belum ada riwayat kedatangan" description="Pindai QR lokasi atau tunjukkan QR Anda saat tiba di arena." />
      </q-tab-panel>

      <q-tab-panel name="bookings" class="q-pa-none">
        <div v-if="bookings.length" class="row">
          <MobileCardItem
            v-for="b in bookings"
            :key="b.id"
            :title="b.business?.name || b.booking_code"
            :subtitle="`${b.booking_code} • ${formatDate(b.scheduled_date)} (${b.start_time?.slice(11, 16)} - ${b.end_time?.slice(11, 16)})`"
            :meta="`Rp ${Number(b.total_amount).toLocaleString('id-ID')}`"
            :badge="{ label: $label(b.status), color: bookingStatusColor(b.status) }"
            @detail="openBookingDetail(b)"
          />
        </div>
        <EmptyState v-else title="Belum ada reservasi" description="Buat reservasi lapangan atau layanan melalui menu Arena." />
      </q-tab-panel>

      <q-tab-panel name="memberships" class="q-pa-none">
        <div v-if="memberships.length" class="row">
          <MobileCardItem
            v-for="m in memberships"
            :key="m.id"
            :title="m.package?.name || 'Paket Membership'"
            :subtitle="`${m.business?.name || '-'} • ${m.ends_at ? `Berlaku s/d ${formatDate(m.ends_at)}` : 'Tanpa batas waktu'}`"
            :meta="`Sisa Sesi: ${m.remaining_sessions ?? 'Unlimited'}`"
            :badge="{ label: $label(m.status), color: m.status === 'active' ? 'positive' : 'grey' }"
            @detail="openMembershipDetail(m)"
          />
        </div>
        <EmptyState v-else title="Belum ada paket membership" description="Paket membership yang Anda beli di kasir akan muncul di sini." />
      </q-tab-panel>

      <q-tab-panel name="transactions" class="q-pa-none">
        <div v-if="transactions.length" class="row">
          <MobileCardItem
            v-for="t in transactions"
            :key="t.id"
            :title="t.invoice_number"
            :subtitle="`${t.business?.name || '-'} • ${formatDateTime(t.created_at)}`"
            :meta="`Rp ${Number(t.total_amount).toLocaleString('id-ID')}`"
            :badge="{ label: $label(t.status), color: t.status === 'paid' ? 'positive' : 'warning' }"
            @detail="openTransactionDetail(t)"
          />
        </div>
        <EmptyState v-else title="Belum ada transaksi" description="Riwayat pembayaran dan pembelian Anda akan tercatat di sini." />
      </q-tab-panel>
    </q-tab-panels>

    <MobileRowDetailDialog
      v-model="detailOpen"
      :title="detailTitle"
      :subtitle="detailSubtitle"
      :fields="detailFields"
    />
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { customerPortalService } from 'src/services/api.service'
import { label } from 'src/utils/labels'
import MobileCardItem from 'src/components/shared/MobileCardItem.vue'
import MobileRowDetailDialog from 'src/components/shared/MobileRowDetailDialog.vue'
import EmptyState from 'src/components/shared/EmptyState.vue'

const loading = ref(true)
const tab = ref('checkins')
const checkIns = ref([])
const bookings = ref([])
const memberships = ref([])
const transactions = ref([])

const detailOpen = ref(false)
const detailTitle = ref('')
const detailSubtitle = ref('')
const detailFields = ref([])

function bookingStatusColor(status) {
  const map = { confirmed: 'info', completed: 'positive', cancelled: 'negative', no_show: 'warning', pending: 'grey' }
  return map[status] || 'grey'
}

function formatDate(val) {
  if (!val) return '-'
  const datePart = String(val).slice(0, 10)
  const [y, m, d] = datePart.split('-').map(Number)
  if (!y || !m || !d) return datePart
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(
    new Date(y, m - 1, d)
  )
}

function formatDateTime(val) {
  if (!val) return '-'
  const d = new Date(val)
  if (Number.isNaN(d.getTime())) return String(val)
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d)
}

function openCheckInDetail(c) {
  detailTitle.value = 'Rincian Kedatangan'
  detailSubtitle.value = c.business?.name || ''
  detailFields.value = [
    { label: 'Arena', value: c.business?.name || '-' },
    { label: 'Cabang', value: c.branch?.name || '-' },
    { label: 'Metode', value: label(c.check_in_method) },
    { label: 'Waktu Masuk', value: formatDateTime(c.checked_in_at) },
    { label: 'Catatan', value: c.notes || '-' },
    { label: 'Status', badge: { label: label(c.status), color: c.status === 'active' ? 'positive' : 'grey' } }
  ]
  detailOpen.value = true
}

function openBookingDetail(b) {
  const itemsText =
    b.items?.map((i) => i.service?.name + (i.resource?.name ? ` (${i.resource.name})` : '')).join(', ') || '-'
  detailTitle.value = 'Rincian Reservasi'
  detailSubtitle.value = b.booking_code
  detailFields.value = [
    { label: 'Kode', value: b.booking_code },
    { label: 'Arena', value: b.business?.name || '-' },
    { label: 'Cabang', value: b.branch?.name || '-' },
    { label: 'Layanan & Fasilitas', value: itemsText },
    { label: 'Tanggal', value: formatDate(b.scheduled_date) },
    { label: 'Jam', value: `${b.start_time?.slice(11, 16)} - ${b.end_time?.slice(11, 16)}` },
    { label: 'Total', value: `Rp ${Number(b.total_amount).toLocaleString('id-ID')}` },
    { label: 'Status', badge: { label: label(b.status), color: bookingStatusColor(b.status) } }
  ]
  detailOpen.value = true
}

function openMembershipDetail(m) {
  detailTitle.value = 'Rincian Membership'
  detailSubtitle.value = m.package?.name || ''
  detailFields.value = [
    { label: 'Paket', value: m.package?.name || '-' },
    { label: 'Arena', value: m.business?.name || '-' },
    { label: 'Sisa Sesi', value: String(m.remaining_sessions ?? 'Unlimited') },
    { label: 'Mulai', value: formatDate(m.starts_at) },
    { label: 'Berakhir', value: m.ends_at ? formatDate(m.ends_at) : 'Tanpa batas waktu' },
    { label: 'Status', badge: { label: label(m.status), color: m.status === 'active' ? 'positive' : 'grey' } }
  ]
  detailOpen.value = true
}

function openTransactionDetail(t) {
  detailTitle.value = 'Rincian Transaksi'
  detailSubtitle.value = t.invoice_number
  detailFields.value = [
    { label: 'Invoice', value: t.invoice_number },
    { label: 'Arena', value: t.business?.name || '-' },
    { label: 'Waktu', value: formatDateTime(t.created_at) },
    { label: 'Total', value: `Rp ${Number(t.total_amount).toLocaleString('id-ID')}` },
    { label: 'Dibayar', value: `Rp ${Number(t.paid_amount).toLocaleString('id-ID')}` },
    { label: 'Status', badge: { label: label(t.status), color: t.status === 'paid' ? 'positive' : 'warning' } }
  ]
  detailOpen.value = true
}

onMounted(async () => {
  loading.value = true
  try {
    const [ci, bk, mb, tr] = await Promise.all([
      customerPortalService.checkIns(),
      customerPortalService.bookings(),
      customerPortalService.memberships(),
      customerPortalService.transactions()
    ])
    checkIns.value = ci.data.data.data || []
    bookings.value = bk.data.data.data || []
    memberships.value = mb.data.data || []
    transactions.value = tr.data.data.data || []
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.kr-compact-tabs :deep(.q-tab) {
  min-width: 0;
  padding: 0 6px;
}

.kr-compact-tabs :deep(.q-tab__label) {
  font-size: 12px;
}
</style>
