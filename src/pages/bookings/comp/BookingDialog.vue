<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 520px">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">Buat Reservasi Baru</div>
          <div class="text-caption kr-text-secondary">Pilih pelanggan, layanan, fasilitas, dan jadwal</div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </div>

      <q-form @submit.prevent="submit">
        <div class="kr-dialog-body q-gutter-y-md">
          <q-select
            v-if="!businessStore.selectedBranchId"
            v-model="form.branch_id"
            :options="branchOptions"
            emit-value
            map-options
            label="Cabang"
            outlined
            dense
            required
            @update:model-value="onBranchChange"
          />
          <q-select
            v-model="form.customer_id"
            :options="customerOptions"
            emit-value
            map-options
            label="Pelanggan"
            outlined
            dense
            required
          />
          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-6">
              <q-select
                v-model="form.service_id"
                :options="serviceOptions"
                emit-value
                map-options
                label="Layanan"
                outlined
                dense
                required
                @update:model-value="form.resource_id = null; availability = null"
              />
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
          <div class="row q-col-gutter-sm items-center">
            <div class="col-12 col-sm-8">
              <q-input v-model="form.start_time" type="datetime-local" :min="minStartTime" label="Waktu Mulai" outlined dense required />
            </div>
            <div class="col-12 col-sm-4">
              <q-btn
                outline
                color="primary"
                icon="event_available"
                label="Cek Slot"
                class="full-width"
                :loading="checkingSlot"
                @click="checkSlot"
              />
            </div>
          </div>

          <div v-if="availability" class="kr-card-elevated q-pa-sm q-gutter-y-xs">
            <div class="row items-center justify-between">
              <span class="text-caption text-weight-bold">
                Ketersediaan ({{ availability.start_time?.slice(11, 16) }} - {{ availability.end_time?.slice(11, 16) }})
              </span>
              <q-badge :color="availability.available ? 'positive' : 'negative'">
                {{ availability.available ? 'Tersedia' : 'Tidak Tersedia' }}
              </q-badge>
            </div>
            <div v-if="availability.resources?.length" class="row q-gutter-xs">
              <q-chip
                v-for="res in availability.resources"
                :key="res.id"
                dense
                clickable
                :outline="form.resource_id !== res.id"
                :color="res.is_available ? 'positive' : 'negative'"
                :text-color="form.resource_id === res.id ? 'white' : undefined"
                @click="res.is_available && (form.resource_id = res.id)"
              >
                {{ res.name }}
              </q-chip>
            </div>
            <div v-if="availability.conflicts?.length" class="text-caption text-negative">
              Bentrok: {{ availability.conflicts.map((c) => `${c.booking_code} (${c.start_time}-${c.end_time})`).join(', ') }}
            </div>
          </div>

          <q-input v-model="form.notes" label="Catatan (opsional)" outlined dense />
        </div>

        <div class="kr-dialog-actions">
          <q-btn flat label="Batal" v-close-popup />
          <q-btn type="submit" color="primary" text-color="white" label="Simpan Reservasi" :loading="saving" />
        </div>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { notify } from 'src/utils/notify'
import { toLocalDateTimeInput, getLocalTodayStart, isBeforeToday } from 'src/utils/date'
import { ref, reactive, computed, watch } from 'vue'
import { bookingService, customerService, serviceApi, resourceService } from 'src/services/api.service'
import { useBusinessStore } from 'src/stores/business'

const props = defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue', 'saved'])
const businessStore = useBusinessStore()

const saving = ref(false)
const checkingSlot = ref(false)
const availability = ref(null)
const customers = ref([])
const services = ref([])
const resources = ref([])

const minStartTime = computed(() => getLocalTodayStart())

const form = reactive({
  branch_id: null,
  customer_id: null,
  service_id: null,
  resource_id: null,
  start_time: toLocalDateTimeInput(),
  notes: ''
})

const activeBranchId = computed(() => businessStore.selectedBranchId || form.branch_id)
const branchOptions = computed(() => businessStore.availableBranches.map((b) => ({ label: b.name, value: b.id })))
const customerOptions = computed(() => customers.value.map((c) => ({ label: c.customer?.full_name, value: c.customer_id })))
const serviceOptions = computed(() => {
  const bid = activeBranchId.value
  return services.value
    .filter((s) => Boolean(s.requires_booking) && (!bid || !s.branch_id || Number(s.branch_id) === Number(bid)))
    .map((s) => ({ label: `${s.name} (Rp ${Number(s.price).toLocaleString('id-ID')})`, value: s.id }))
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
  availability.value = null
  if (!serviceOptions.value.some((s) => s.value === form.service_id)) {
    form.service_id = serviceOptions.value[0]?.value || null
  }
}

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    availability.value = null
    if (isBeforeToday(form.start_time)) {
      form.start_time = toLocalDateTimeInput()
    }
    const [cRes, sRes, rRes] = await Promise.all([
      customerService.list({ per_page: 100 }),
      serviceApi.list({ active_only: 1 }),
      resourceService.list({ status: 'available' })
    ])
    customers.value = cRes.data.data.data || []
    services.value = sRes.data.data || []
    resources.value = rRes.data.data || []
  }
)

async function checkSlot() {
  const branchId = businessStore.selectedBranchId || form.branch_id
  if (!branchId || !form.service_id || !form.start_time) {
    notify.warning('Pilih cabang, layanan, dan waktu mulai terlebih dahulu.')
    return
  }
  if (isBeforeToday(form.start_time)) {
    notify.warning('Tidak dapat memeriksa slot untuk tanggal sebelum hari ini.')
    return
  }
  checkingSlot.value = true
  try {
    const { data } = await bookingService.checkAvailability({
      branch_id: branchId,
      service_id: form.service_id,
      resource_id: form.resource_id || undefined,
      start_time: form.start_time.replace('T', ' ')
    })
    availability.value = data.data
  } catch (err) {
    notify.error(err, 'Gagal memeriksa ketersediaan.')
  } finally {
    checkingSlot.value = false
  }
}

async function submit() {
  if (isBeforeToday(form.start_time)) {
    notify.warning('Tanggal reservasi tidak boleh sebelum hari ini.')
    return
  }
  saving.value = true
  try {
    await bookingService.create({
      branch_id: businessStore.selectedBranchId || form.branch_id,
      customer_id: form.customer_id,
      notes: form.notes,
      items: [
        {
          service_id: form.service_id,
          resource_id: form.resource_id,
          start_time: form.start_time.replace('T', ' ')
        }
      ]
    })
    notify.success('Reservasi berhasil dibuat!')
    emit('update:modelValue', false)
    emit('saved')
  } catch (err) {
    notify.error(err, 'Gagal membuat reservasi.')
  } finally {
    saving.value = false
  }
}
</script>
