<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-gutter-sm q-mb-md">
      <div class="text-h5 text-weight-bold">Reservasi &amp; Jadwal</div>
      <div class="row q-gutter-sm">
        <q-btn outline color="primary" icon="event_available" label="Cek Ketersediaan" @click="openCheckDialog(null)" />
        <q-btn color="primary" text-color="white" icon="add" label="Buat Reservasi" @click="dialogOpen = true" />
      </div>
    </div>

    <q-table
      :rows="bookings"
      :columns="columns"
      row-key="id"
      :loading="loading"
      flat
            class="kr-table"
      :grid="$q.screen.xs"
    >
      <template #body-cell-items_summary="props">
        <q-td :props="props">
          <div v-for="item in props.row.items || []" :key="item.id" class="text-body2">
            <span class="text-weight-medium">{{ item.service?.name || 'Layanan' }}</span>
            <span v-if="item.resource?.name" class="kr-text-secondary"> &bull; {{ item.resource.name }}</span>
          </div>
          <div v-if="props.row.notes" class="text-caption kr-text-secondary">
            Catatan: {{ props.row.notes }}
          </div>
        </q-td>
      </template>
      <template #body-cell-status="props">
        <q-td :props="props">
          <div class="row items-center q-gutter-xs no-wrap">
            <q-badge :color="statusColor(props.value)">{{ $label(props.value) }}</q-badge>
            <q-badge v-if="props.row.is_paid" color="positive" outline>Lunas</q-badge>
          </div>
        </q-td>
      </template>
      <template #body-cell-actions="props">
        <q-td :props="props">
          <ActionMenu v-if="!['completed', 'cancelled', 'no_show'].includes(props.row.status)" :items="bookingActions(props.row)" />
          <span v-else class="text-caption kr-text-secondary">-</span>
        </q-td>
      </template>
      <template #item="props">
        <MobileCardItem
          :title="props.row.customer?.full_name || 'Pelanggan'"
          :subtitle="`${props.row.booking_code} • ${formatDate(props.row.scheduled_date)} (${props.row.start_time?.slice(11, 16)} - ${props.row.end_time?.slice(11, 16)})`"
          :meta="`Rp ${Number(props.row.total_amount).toLocaleString('id-ID')}`"
          :badge="{ label: $label(props.row.status), color: statusColor(props.row.status) }"
          @detail="openRowDetail(props.row)"
        />
      </template>
    </q-table>

    <BookingDialog v-model="dialogOpen" @saved="loadBookings" />
    <AvailabilityCheckDialog v-model="checkOpen" :booking="selectedBooking" @confirmed="loadBookings" />
    <MobileRowDetailDialog
      v-model="detailOpen"
      title="Rincian Reservasi"
      :subtitle="detailRow?.booking_code || ''"
      :fields="detailFields"
    >
      <template #actions>
        <q-btn
          v-if="detailRow?.status === 'pending'"
          outline
          color="primary"
          icon="event_available"
          label="Cek Slot"
          @click="detailOpen = false; openCheckDialog(detailRow)"
        />
        <q-btn-dropdown
          v-if="detailRow && !['completed', 'cancelled', 'no_show'].includes(detailRow.status)"
          color="primary"
          text-color="white"
          label="Ubah Status"
        >
          <q-list dense class="kr-bg-secondary">
            <q-item
              v-for="st in ['confirmed', 'completed', 'cancelled', 'no_show']"
              :key="st"
              clickable
              v-close-popup
              @click="changeStatus(detailRow.id, st); detailOpen = false"
            >
              <q-item-section>{{ $label(st) }}</q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
      </template>
    </MobileRowDetailDialog>
  </q-page>
</template>

<script setup>
import { notify } from 'src/utils/notify'
import { ref, computed, onMounted } from 'vue'
import { bookingService } from 'src/services/api.service'
import { label } from 'src/utils/labels'
import BookingDialog from './comp/BookingDialog.vue'
import AvailabilityCheckDialog from './comp/AvailabilityCheckDialog.vue'
import MobileCardItem from 'src/components/shared/MobileCardItem.vue'
import MobileRowDetailDialog from 'src/components/shared/MobileRowDetailDialog.vue'
import ActionMenu from 'src/components/shared/ActionMenu.vue'

const bookings = ref([])
const loading = ref(false)
const dialogOpen = ref(false)
const checkOpen = ref(false)
const selectedBooking = ref(null)
const detailOpen = ref(false)
const detailRow = ref(null)

function openCheckDialog(booking) {
  selectedBooking.value = booking
  checkOpen.value = true
}

function bookingActions(row) {
  return [
    {
      label: 'Cek Slot',
      icon: 'event_available',
      color: 'primary',
      show: row.status === 'pending',
      action: () => openCheckDialog(row)
    },
    { separator: true, show: row.status === 'pending' },
    { label: 'Konfirmasi', icon: 'check_circle', color: 'positive', action: () => changeStatus(row.id, 'confirmed') },
    { label: 'Selesai', icon: 'task_alt', color: 'primary', action: () => changeStatus(row.id, 'completed') },
    { label: 'Batalkan', icon: 'cancel', color: 'negative', show: !row.is_paid, action: () => changeStatus(row.id, 'cancelled') },
    { label: 'Tidak Hadir', icon: 'person_off', color: 'warning', action: () => changeStatus(row.id, 'no_show') }
  ]
}

function openRowDetail(row) {
  detailRow.value = row
  detailOpen.value = true
}

const detailFields = computed(() => {
  const r = detailRow.value
  if (!r) return []
  const itemsText =
    r.items?.map((i) => i.service?.name + (i.resource?.name ? ` (${i.resource.name})` : '')).join(', ') || '-'
  return [
    { label: 'Kode', value: r.booking_code },
    { label: 'Pelanggan', value: r.customer?.full_name || '-' },
    { label: 'Layanan & Fasilitas', value: itemsText },
    { label: 'Catatan', value: r.notes || '-' },
    { label: 'Cabang', value: r.branch?.name || '-' },
    { label: 'Tanggal', value: formatDate(r.scheduled_date) },
    { label: 'Jam', value: `${r.start_time?.slice(11, 16)} - ${r.end_time?.slice(11, 16)}` },
    { label: 'Total', value: `Rp ${Number(r.total_amount).toLocaleString('id-ID')}` },
    { label: 'Status', badge: { label: label(r.status), color: statusColor(r.status) } }
  ]
})

function formatDate(val) {
  if (!val) return '-'
  const datePart = String(val).slice(0, 10)
  const [y, m, d] = datePart.split('-').map(Number)
  if (!y || !m || !d) return datePart
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(
    new Date(y, m - 1, d)
  )
}

const columns = [
  { name: 'booking_code', label: 'Kode', field: 'booking_code', align: 'left' },
  { name: 'customer', label: 'Pelanggan', field: (r) => r.customer?.full_name, align: 'left' },
  { name: 'items_summary', label: 'Layanan & Fasilitas', field: (r) => r.items?.map((i) => i.service?.name).join(', ') || '-', align: 'left' },
  { name: 'branch', label: 'Cabang', field: (r) => r.branch?.name, align: 'left' },
  { name: 'scheduled_date', label: 'Tanggal', field: (r) => formatDate(r.scheduled_date), align: 'left' },
  { name: 'time', label: 'Jam', field: (r) => `${r.start_time?.slice(11, 16)} - ${r.end_time?.slice(11, 16)}`, align: 'left' },
  { name: 'total_amount', label: 'Total', field: (r) => 'Rp ' + Number(r.total_amount).toLocaleString('id-ID'), align: 'right' },
  { name: 'status', label: 'Status', field: 'status', align: 'center' },
  { name: 'actions', label: 'Aksi', field: 'id', align: 'center' }
]

function statusColor(status) {
  const map = { confirmed: 'info', completed: 'positive', cancelled: 'negative', no_show: 'warning', pending: 'grey' }
  return map[status] || 'grey'
}

async function loadBookings() {
  loading.value = true
  try {
    const { data } = await bookingService.list()
    bookings.value = data.data.data || []
  } finally {
    loading.value = false
  }
}

async function changeStatus(id, status) {
  try {
    await bookingService.updateStatus(id, { status })
    notify.success('Status reservasi diperbarui.')
    await loadBookings()
  } catch (err) {
    notify.error(err, 'Gagal ubah status.')
  }
}

onMounted(loadBookings)
</script>
