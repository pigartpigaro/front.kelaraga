<template>
  <q-page class="q-pa-md">
    <div class="text-h5 text-weight-bold q-mb-md">Laporan Usaha &amp; Kategori Olahraga</div>

    <ReportFilter
      v-model="filters"
      :sports="sports"
      :services="services"
      :branches="branches"
      :loading="loading"
      class="q-mb-md"
      @apply="loadReport"
    />

    <div v-if="loading && !loaded" class="column items-center justify-center q-pa-xl">
      <q-spinner-dots color="primary" size="42px" />
      <div class="text-caption kr-text-secondary q-mt-sm">Memuat laporan...</div>
    </div>

    <template v-else>
      <ReportSummary :summary="report.summary" class="q-mb-md" />

      <q-tabs v-model="reportTab" dense align="left" active-color="primary" indicator-color="secondary" class="q-mb-md">
        <q-tab name="sport" icon="sports" label="Per Kategori Olahraga" />
        <q-tab name="service" icon="fitness_center" label="Per Layanan &amp; Produk" />
        <q-tab name="branch" icon="store" label="Per Cabang" />
        <q-tab name="activity" icon="login" label="Kunjungan &amp; Reservasi" />
        <q-tab name="expense" icon="receipt_long" label="Pengeluaran" />
      </q-tabs>

      <q-tab-panels v-model="reportTab" animated class="bg-transparent">
        <q-tab-panel name="sport" class="q-pa-none">
          <ReportTable title="Laporan per Kategori Olahraga" :rows="report.by_sport" :columns="sportColumns" />
        </q-tab-panel>

        <q-tab-panel name="service" class="q-pa-none">
          <ReportTable title="Laporan per Layanan &amp; Produk F&amp;B" :rows="report.by_service" :columns="serviceColumns" />
        </q-tab-panel>

        <q-tab-panel name="branch" class="q-pa-none">
          <ReportTable title="Laporan per Cabang" :rows="report.by_branch" :columns="branchColumns" />
        </q-tab-panel>

        <q-tab-panel name="activity" class="q-pa-none">
          <div class="row q-col-gutter-md">
            <div class="col-6 col-md-3">
              <StatCard label="Total Kunjungan" :value="report.summary.total_visits" icon="login" />
            </div>
            <div class="col-6 col-md-3">
              <StatCard label="Tanpa Kategori Olahraga" :value="report.summary.unassigned_sport_visits" icon="help_outline" />
            </div>
            <div class="col-6 col-md-3">
              <StatCard label="Total Reservasi" :value="report.summary.total_bookings" icon="event" />
            </div>
            <div class="col-6 col-md-3">
              <StatCard label="Pemakaian Layanan" :value="report.summary.total_service_usages" icon="fitness_center" />
            </div>
          </div>
        </q-tab-panel>

        <q-tab-panel name="expense" class="q-pa-none">
          <ReportTable title="Laporan Pengeluaran per Kategori" :rows="report.by_expense_category" :columns="expenseColumns" />
        </q-tab-panel>
      </q-tab-panels>
    </template>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { reportService, sportService, serviceApi, businessService } from 'src/services/api.service'
import { label } from 'src/utils/labels'
import StatCard from 'src/components/shared/StatCard.vue'
import ReportFilter from './comp/ReportFilter.vue'
import ReportSummary from './comp/ReportSummary.vue'
import ReportTable from './comp/ReportTable.vue'

const loading = ref(false)
const loaded = ref(false)
const reportTab = ref('sport')
const sports = ref([])
const services = ref([])
const branches = ref([])

const filters = ref({
  branch_id: null,
  sport_id: 'all',
  service_id: null,
  date_from: new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10),
  date_to: new Date().toISOString().slice(0, 10),
  status: null
})

const report = ref({
  summary: {
    total_visits: 0,
    unassigned_sport_visits: 0,
    total_bookings: 0,
    total_transactions: 0,
    gross_revenue: 0,
    refund_total: 0,
    net_revenue: 0,
    total_expenses: 0,
    net_profit: 0,
    total_service_usages: 0,
    active_memberships: 0
  },
  by_sport: [],
  by_service: [],
  by_branch: [],
  by_expense_category: []
})

const formatRp = (val) => 'Rp ' + Number(val || 0).toLocaleString('id-ID')

const sportColumns = [
  { name: 'sport_name', label: 'Olahraga', field: 'sport_name', align: 'left' },
  { name: 'total_bookings', label: 'Reservasi', field: 'total_bookings', align: 'right' },
  { name: 'total_transactions', label: 'Transaksi', field: 'total_transactions', align: 'right' },
  { name: 'total_service_usages', label: 'Pemakaian', field: 'total_service_usages', align: 'right' },
  { name: 'total_revenue', label: 'Pendapatan', field: 'total_revenue', align: 'right', format: formatRp }
]

const serviceColumns = [
  { name: 'service_name', label: 'Layanan / Produk', field: 'service_name', align: 'left' },
  { name: 'sport_name', label: 'Olahraga', field: 'sport_name', align: 'left' },
  { name: 'total_qty', label: 'Qty', field: 'total_qty', align: 'right' },
  { name: 'total_revenue', label: 'Pendapatan', field: 'total_revenue', align: 'right', format: formatRp }
]

const branchColumns = [
  { name: 'branch_name', label: 'Cabang', field: 'branch_name', align: 'left' },
  { name: 'total_transactions', label: 'Transaksi', field: 'total_transactions', align: 'right' },
  { name: 'total_paid', label: 'Total Dibayar', field: 'total_paid', align: 'right', format: formatRp }
]

const expenseColumns = [
  { name: 'category', label: 'Kategori Pengeluaran', field: (r) => label(r.category), align: 'left' },
  { name: 'total_count', label: 'Jumlah Transaksi', field: 'total_count', align: 'right' },
  { name: 'total_amount', label: 'Total Nominal', field: 'total_amount', align: 'right', format: formatRp }
]

async function loadMeta() {
  const [spRes, svRes, brRes] = await Promise.all([
    sportService.list(),
    serviceApi.list(),
    businessService.getBranches()
  ])
  sports.value = spRes.data.data || []
  services.value = svRes.data.data || []
  branches.value = brRes.data.data || []
}

async function loadReport() {
  loading.value = true
  try {
    const { data } = await reportService.get(filters.value)
    report.value = data.data
    loaded.value = true
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadMeta()
  await loadReport()
})
</script>
