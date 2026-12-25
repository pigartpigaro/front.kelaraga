<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 600px; width: 95vw">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">Cek Ketersediaan Jadwal</div>
          <div class="text-caption kr-text-secondary">
            {{ booking ? `Memeriksa slot untuk ${booking.booking_code}` : 'Periksa ketersediaan layanan dan fasilitas sebelum konfirmasi' }}
          </div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </div>

      <div class="kr-dialog-body q-gutter-y-md">
        <div class="row q-col-gutter-sm">
          <div v-if="!businessStore.selectedBranchId" class="col-12 col-sm-6">
            <q-select
              v-model="form.branch_id"
              :options="branchOptions"
              emit-value
              map-options
              label="Cabang"
              outlined
              dense
              @update:model-value="onBranchChange"
            />
          </div>
          <div :class="businessStore.selectedBranchId ? 'col-12 col-sm-6' : 'col-12 col-sm-6'">
            <q-select
              v-model="form.service_id"
              :options="serviceOptions"
              emit-value
              map-options
              label="Layanan"
              outlined
              dense
              @update:model-value="form.resource_id = null; result = null"
            />
          </div>
          <div class="col-12 col-sm-6">
            <q-input v-model="form.start_time" type="datetime-local" :min="minStartTime" label="Waktu Mulai" outlined dense />
          </div>
          <div class="col-12 col-sm-6">
            <q-select
              v-model="form.resource_id"
              :options="resourceOptions"
              emit-value
              map-options
              label="Fasilitas (opsional)"
              outlined
              dense
              clearable
            />
          </div>
        </div>

        <div class="row justify-end">
          <q-btn
            color="primary"
            text-color="white"
            icon="event_available"
            label="Periksa Ketersediaan"
            :loading="checking"
            @click="runCheck"
          />
        </div>

        <div v-if="result" class="kr-card-elevated q-pa-md q-gutter-y-sm">
          <div class="row items-center justify-between">
            <div class="text-subtitle2 text-weight-bold">
              {{ result.service?.name }} ({{ result.start_time?.slice(11, 16) }} - {{ result.end_time?.slice(11, 16) }})
            </div>
            <q-badge :color="result.available ? 'positive' : 'negative'" class="q-px-sm q-py-xs">
              {{ result.available ? 'Tersedia' : 'Tidak Tersedia' }}
            </q-badge>
          </div>

          <div v-if="result.resources?.length" class="q-gutter-y-xs">
            <div class="text-caption kr-text-secondary">Status Fasilitas pada Jam Ini:</div>
            <div class="row q-gutter-xs">
              <q-chip
                v-for="res in result.resources"
                :key="res.id"
                dense
                :color="res.is_available ? 'positive' : 'negative'"
                text-color="white"
                :icon="res.is_available ? 'check_circle' : 'block'"
              >
                {{ res.name }}
                <span v-if="!res.is_available && res.conflicts?.length" class="q-ml-xs">
                  ({{ res.conflicts[0].booking_code }})
                </span>
              </q-chip>
            </div>
          </div>

          <div v-if="result.conflicts?.length" class="text-caption text-negative">
            Bentrok dengan:
            <span v-for="(c, i) in result.conflicts" :key="c.booking_id">
              {{ i > 0 ? ', ' : '' }}{{ c.booking_code }} ({{ c.customer_name || 'Pelanggan' }}, {{ c.start_time }}-{{ c.end_time }})
            </span>
          </div>
        </div>
      </div>

      <div class="kr-dialog-actions">
        <q-btn flat label="Tutup" v-close-popup />
        <q-btn
          v-if="booking && booking.status === 'pending' && result?.available"
          color="positive"
          text-color="white"
          icon="check_circle"
          label="Konfirmasi Reservasi"
          :loading="confirming"
          @click="confirmBooking"
        />
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { bookingService, serviceApi, resourceService } from 'src/services/api.service'
import { useBusinessStore } from 'src/stores/business'
import { notify } from 'src/utils/notify'
import { toLocalDateTimeInput, getLocalTodayStart, isBeforeToday } from 'src/utils/date'

const props = defineProps({
  modelValue: Boolean,
  booking: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'confirmed'])
const businessStore = useBusinessStore()

const checking = ref(false)
const confirming = ref(false)
const services = ref([])
const resources = ref([])
const result = ref(null)

const minStartTime = computed(() => getLocalTodayStart())

const form = reactive({
  branch_id: null,
  service_id: null,
  resource_id: null,
  start_time: toLocalDateTimeInput()
})

const activeBranchId = computed(() => businessStore.selectedBranchId || form.branch_id)
const branchOptions = computed(() => businessStore.availableBranches.map((b) => ({ label: b.name, value: b.id })))
const serviceOptions = computed(() => {
  const bid = activeBranchId.value
  return services.value
    .filter((s) => Boolean(s.requires_booking) && (!bid || !s.branch_id || Number(s.branch_id) === Number(bid)))
    .map((s) => ({ label: s.name, value: s.id }))
})
const selectedService = computed(() => services.value.find((s) => s.id === form.service_id) || null)
const resourceOptions = computed(() => {
  const bid = activeBranchId.value
  const sportId = selectedService.value?.sport_id
  return resources.value
    .filter(
      (r) =>
        (!bid || Number(r.branch_id) === Number(bid)) &&
        (!sportId || !r.sport_id || Number(r.sport_id) === Number(sportId))
    )
    .map((r) => ({ label: r.name, value: r.id }))
})

function onBranchChange() {
  form.resource_id = null
  result.value = null
  const validService = serviceOptions.value.some((s) => s.value === form.service_id)
  if (!validService) {
    form.service_id = serviceOptions.value[0]?.value || null
  }
}

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    result.value = null
    const [sRes, rRes] = await Promise.all([
      serviceApi.list({ active_only: 1 }),
      resourceService.list({ status: 'available' })
    ])
    services.value = sRes.data.data || []
    resources.value = rRes.data.data || []

    if (props.booking) {
      const firstItem = props.booking.items?.[0]
      form.branch_id = props.booking.branch_id
      form.service_id = firstItem?.service_id || null
      form.resource_id = firstItem?.resource_id || null
      form.start_time = (props.booking.start_time || '').slice(0, 16).replace(' ', 'T')
      await runCheck()
    } else {
      form.branch_id = businessStore.selectedBranchId || branchOptions.value[0]?.value || null
      form.service_id = serviceOptions.value[0]?.value || null
      form.resource_id = null
      form.start_time = toLocalDateTimeInput()
    }
  }
)

async function runCheck() {
  const branchId = businessStore.selectedBranchId || form.branch_id
  if (!branchId || !form.service_id || !form.start_time) {
    notify.warning('Pilih cabang, layanan, dan waktu mulai terlebih dahulu.')
    return
  }
  if (isBeforeToday(form.start_time)) {
    notify.warning('Tidak dapat memeriksa slot untuk tanggal sebelum hari ini.')
    return
  }
  checking.value = true
  try {
    const { data } = await bookingService.checkAvailability({
      branch_id: branchId,
      service_id: form.service_id,
      resource_id: form.resource_id || undefined,
      start_time: form.start_time.replace('T', ' '),
      exclude_booking_id: props.booking?.id || undefined
    })
    result.value = data.data
  } catch (err) {
    notify.error(err, 'Gagal memeriksa ketersediaan.')
  } finally {
    checking.value = false
  }
}

async function confirmBooking() {
  if (!props.booking) return
  confirming.value = true
  try {
    await bookingService.updateStatus(props.booking.id, { status: 'confirmed' })
    notify.success('Reservasi berhasil dikonfirmasi.')
    emit('confirmed')
    emit('update:modelValue', false)
  } catch (err) {
    notify.error(err, 'Gagal mengonfirmasi reservasi.')
  } finally {
    confirming.value = false
  }
}
</script>
