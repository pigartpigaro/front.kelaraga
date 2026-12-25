<template>
  <q-page class="q-pa-md">
    <div class="text-h5 text-weight-bold q-mb-md">Kehadiran &amp; QR</div>

    <q-tabs
      v-model="tab"
      dense
      no-caps
      align="left"
      active-color="primary"
      indicator-color="secondary"
      class="q-mb-md"
    >
      <q-tab name="scan" icon="qr_code_scanner" label="Scan &amp; QR Cabang" />
      <q-tab name="history" icon="history" label="Riwayat Kedatangan" />
    </q-tabs>

    <q-tab-panels v-model="tab" animated class="bg-transparent">
      <q-tab-panel name="scan" class="q-pa-none">
        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-6">
            <CheckInScanner @checked-in="onCheckedIn" />
          </div>

          <div v-if="visibleBranches.length" class="col-12 col-md-6 q-gutter-y-sm">
            <div class="text-subtitle2 text-weight-bold kr-text-secondary">
              QR Code Lokasi Cabang (Untuk Dipindai Pelanggan)
            </div>
            <BranchQrCard
              v-for="branch in visibleBranches"
              :key="branch.id"
              :branch="branch"
              @rotated="loadBranches"
            />
          </div>
        </div>
      </q-tab-panel>

      <q-tab-panel name="history" class="q-pa-none">
        <CheckInHistory
          :items="items"
          :loading="loading"
          :search="search"
          :page="page"
          :last-page="lastPage"
          :total="total"
          @refresh="loadHistory(page)"
          @search="onSearch"
          @page-change="loadHistory"
          @checkout="handleCheckout"
        />
      </q-tab-panel>
    </q-tab-panels>
  </q-page>
</template>

<script setup>
import { notify } from 'src/utils/notify'
import { ref, computed, onMounted } from 'vue'
import { checkInService, businessService } from 'src/services/api.service'
import { useBusinessStore } from 'src/stores/business'
import CheckInScanner from './comp/CheckInScanner.vue'
import CheckInHistory from './comp/CheckInHistory.vue'
import BranchQrCard from 'src/pages/staff/comp/BranchQrCard.vue'

const businessStore = useBusinessStore()
const tab = ref('scan')
const items = ref([])
const branches = ref([])
const loading = ref(false)
const search = ref('')
const page = ref(1)
const lastPage = ref(1)
const total = ref(0)

const visibleBranches = computed(() => {
  if (businessStore.selectedBranchId) {
    return branches.value.filter((b) => b.id === businessStore.selectedBranchId)
  }
  return branches.value
})

async function loadHistory(targetPage = page.value) {
  loading.value = true
  try {
    page.value = targetPage
    const { data } = await checkInService.list({
      page: targetPage,
      per_page: 20,
      search: search.value || undefined
    })
    const paginated = data.data
    items.value = paginated.data || []
    lastPage.value = paginated.last_page || 1
    total.value = paginated.total || 0
  } finally {
    loading.value = false
  }
}

function onSearch(val) {
  search.value = val
  loadHistory(1)
}

function onCheckedIn() {
  loadHistory(1)
}

async function loadBranches() {
  try {
    const { data } = await businessService.getBranches()
    branches.value = data.data || []
  } catch {
    branches.value = []
  }
}

async function handleCheckout(id) {
  await checkInService.checkOut(id)
  notify.success('Check-out dicatat.')
  await loadHistory(page.value)
}

onMounted(() => {
  loadHistory(1)
  loadBranches()
})
</script>
