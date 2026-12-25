<template>
  <q-page class="q-pa-md">
    <div class="text-h5 text-weight-bold q-mb-md">Arena &amp; Layanan</div>

    <div v-if="loading" class="column items-center justify-center q-pa-xl">
      <q-spinner-dots color="primary" size="42px" />
      <div class="text-caption kr-text-secondary q-mt-sm">Memuat daftar arena...</div>
    </div>

    <div v-else-if="businesses.length" class="row q-col-gutter-md">
      <div v-for="biz in businesses" :key="biz.id" class="col-12 col-sm-6">
        <q-card class="kr-card q-pa-md full-height column justify-between">
          <div>
            <div class="row items-start justify-between no-wrap q-gutter-x-sm">
              <div class="text-subtitle1 text-weight-bold">{{ biz.name }}</div>
              <q-badge v-if="biz.is_joined" color="positive">Tergabung</q-badge>
            </div>
            <div v-if="biz.address" class="text-caption kr-text-secondary q-mt-xs">{{ biz.address }}</div>
          </div>
          <q-btn
            color="primary"
            text-color="white"
            label="Lihat Layanan & Reservasi"
            class="q-mt-md full-width"
            :loading="loadingCatalogId === biz.id"
            @click="openCatalog(biz.id)"
          />
        </q-card>
      </div>
    </div>
    <EmptyState
      v-else
      title="Belum terdaftar di arena mana pun"
      description="Anda akan melihat tempat usaha di sini setelah didaftarkan oleh admin/staf atau berlangganan di arena tersebut."
    />

    <q-dialog v-model="catalogOpen">
      <q-card style="max-width: 520px; width: 95vw">
        <div class="kr-dialog-header">
          <div>
            <div class="text-h6 text-weight-bold">{{ catalog?.business?.name }}</div>
            <div class="text-caption kr-text-secondary">Pilih cabang, layanan, fasilitas, dan jadwal reservasi</div>
          </div>
          <q-btn flat round dense icon="close" v-close-popup />
        </div>

        <q-form @submit.prevent="submitBooking">
          <div v-if="catalog" class="kr-dialog-body q-gutter-y-md">
            <q-select
              v-model="bookForm.branch_id"
              :options="catalog.business.branches.map((b) => ({ label: b.name, value: b.id }))"
              emit-value
              map-options
              label="Pilih Cabang"
              outlined
              dense
              @update:model-value="onBranchChange"
            />
            <q-select
              v-model="bookForm.service_id"
              :options="filteredServices.map((s) => ({ label: `${s.name} (${s.sport?.name || 'Umum'}) - Rp ${Number(s.price).toLocaleString('id-ID')}`, value: s.id }))"
              emit-value
              map-options
              label="Pilih Layanan"
              outlined
              dense
              @update:model-value="bookForm.resource_id = null"
            />
            <q-select
              v-model="bookForm.resource_id"
              :options="filteredResources.map((r) => ({ label: r.name, value: r.id }))"
              emit-value
              map-options
              label="Pilih Fasilitas (opsional)"
              outlined
              dense
              clearable
            />
            <q-input v-model="bookForm.start_time" type="datetime-local" :min="minStartTime" label="Waktu Mulai" outlined dense />
          </div>

          <div class="kr-dialog-actions">
            <q-btn flat label="Tutup" v-close-popup />
            <q-btn type="submit" color="primary" text-color="white" label="Buat Reservasi" :loading="bookingLoading" />
          </div>
        </q-form>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { notify } from 'src/utils/notify'
import { toLocalDateTimeInput, getLocalTodayStart, isBeforeToday } from 'src/utils/date'
import { ref, reactive, computed, onMounted } from 'vue'
import { customerPortalService } from 'src/services/api.service'
import EmptyState from 'src/components/shared/EmptyState.vue'

const loading = ref(true)
const loadingCatalogId = ref(null)
const businesses = ref([])
const catalogOpen = ref(false)
const catalog = ref(null)
const bookingLoading = ref(false)

const minStartTime = computed(() => getLocalTodayStart())

const bookForm = reactive({
  business_id: null,
  branch_id: null,
  service_id: null,
  resource_id: null,
  start_time: toLocalDateTimeInput(new Date(Date.now() + 86400000))
})

const filteredServices = computed(() => {
  const list = catalog.value?.services || []
  return list.filter(
    (s) =>
      Boolean(s.requires_booking) &&
      (!bookForm.branch_id || !s.branch_id || Number(s.branch_id) === Number(bookForm.branch_id))
  )
})

const selectedService = computed(
  () => filteredServices.value.find((s) => s.id === bookForm.service_id) || null
)

const filteredResources = computed(() => {
  const list = catalog.value?.resources || []
  const sportId = selectedService.value?.sport_id
  return list.filter(
    (r) =>
      (!bookForm.branch_id || Number(r.branch_id) === Number(bookForm.branch_id)) &&
      (!sportId || !r.sport_id || Number(r.sport_id) === Number(sportId))
  )
})

function onBranchChange() {
  bookForm.resource_id = null
  bookForm.service_id = filteredServices.value[0]?.id || null
}

async function openCatalog(businessId) {
  loadingCatalogId.value = businessId
  try {
    const { data } = await customerPortalService.businessCatalog(businessId)
    catalog.value = data.data
    bookForm.business_id = businessId
    bookForm.branch_id = catalog.value.business.branches?.[0]?.id || null
    bookForm.service_id = filteredServices.value[0]?.id || null
    bookForm.resource_id = null
    catalogOpen.value = true
  } finally {
    loadingCatalogId.value = null
  }
}

async function submitBooking() {
  if (isBeforeToday(bookForm.start_time)) {
    notify.warning('Tanggal reservasi tidak boleh sebelum hari ini.')
    return
  }
  bookingLoading.value = true
  try {
    await customerPortalService.createBooking({
      business_id: bookForm.business_id,
      branch_id: bookForm.branch_id,
      items: [
        {
          service_id: bookForm.service_id,
          resource_id: bookForm.resource_id,
          start_time: bookForm.start_time.replace('T', ' ')
        }
      ]
    })
    notify.success('Reservasi berhasil dibuat!')
    catalogOpen.value = false
  } catch (err) {
    notify.error(err, 'Gagal membuat reservasi.')
  } finally {
    bookingLoading.value = false
  }
}

onMounted(async () => {
  loading.value = true
  try {
    const { data } = await customerPortalService.businesses()
    businesses.value = data.data || []
  } finally {
    loading.value = false
  }
})
</script>
