<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold">Dashboard</div>
        <div class="text-caption kr-text-secondary">
          Ringkasan operasional real-time sesuai usaha dan cabang terpilih
        </div>
      </div>
      <q-btn outline color="primary" icon="refresh" label="Muat Ulang" :loading="loading" @click="loadDashboard" />
    </div>

    <div v-if="loading && !resources.length" class="column items-center justify-center q-pa-xl">
      <q-spinner-dots color="primary" size="42px" />
      <div class="text-caption kr-text-secondary q-mt-sm">Memuat ringkasan dashboard...</div>
    </div>

    <template v-else>
      <div class="row q-col-gutter-md q-mb-md">
      <div class="col-12 col-sm-6 col-md-3">
        <StatCard label="Pengunjung Hari Ini" :value="summary.today_visitors" icon="login" />
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <StatCard label="Reservasi Hari Ini" :value="summary.today_bookings" icon="event_available" />
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <StatCard label="Pendapatan Hari Ini" :value="formatRp(summary.today_revenue)" icon="payments" />
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <StatCard label="Anggota Aktif" :value="summary.active_memberships" icon="card_membership" />
      </div>
    </div>

    <div class="row q-col-gutter-md q-mb-md">
      <div class="col-12 col-md-7">
        <q-card class="kr-card q-pa-md full-height">
          <div class="text-subtitle1 text-weight-bold q-mb-sm">Statistik Penggunaan Layanan per Olahraga (30 Hari)</div>
          <q-list v-if="sportStats.length" separator>
            <q-item v-for="stat in sportStats" :key="stat.sport_id">
              <q-item-section>
                <q-item-label class="text-weight-medium">{{ stat.sport_name }}</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-badge color="primary" text-color="white">{{ stat.total_usages }} sesi</q-badge>
              </q-item-section>
            </q-item>
          </q-list>
          <EmptyState v-else title="Belum ada data penggunaan layanan" />
        </q-card>
      </div>

      <div class="col-12 col-md-5">
        <q-card class="kr-card q-pa-md full-height">
          <div class="row items-center justify-between q-mb-sm">
            <div>
              <div class="text-subtitle1 text-weight-bold">Paket Membership Populer</div>
              <div class="text-caption kr-text-secondary">Berdasarkan jumlah pelanggan aktif</div>
            </div>
            <q-badge v-if="popularPackages.length" color="secondary" text-color="dark">
              Top {{ popularPackages.length }}
            </q-badge>
          </div>

          <div v-if="popularPackages.length" class="q-gutter-y-md kr-list-scroll q-pt-xs">
            <div v-for="(pkg, idx) in popularPackages" :key="pkg.package_id">
              <div class="row items-center justify-between q-mb-xs">
                <div class="row items-center q-gutter-x-xs col" style="min-width: 0">
                  <q-badge :color="idx === 0 ? 'primary' : 'grey-4'" :text-color="idx === 0 ? 'white' : 'dark'">
                    #{{ idx + 1 }}
                  </q-badge>
                  <span class="text-body2 text-weight-medium ellipsis">{{ pkg.package_name }}</span>
                </div>
                <span class="text-caption text-weight-bold kr-accent-text text-no-wrap q-ml-sm">
                  {{ pkg.customer_count }} pelanggan
                </span>
              </div>
              <q-linear-progress
                :value="maxPackageCustomers > 0 ? pkg.customer_count / maxPackageCustomers : 0"
                size="10px"
                rounded
                color="primary"
                track-color="grey-3"
              />
              <div class="text-caption kr-text-secondary q-mt-xs">
                {{ $label(pkg.package_type) }}
              </div>
            </div>
          </div>
          <EmptyState v-else title="Belum ada paket aktif dimiliki pelanggan" />
        </q-card>
      </div>
    </div>

    <q-card class="kr-card q-pa-md">
      <div class="text-subtitle1 text-weight-bold q-mb-sm">Status Fasilitas / Resource</div>
      <div class="row q-col-gutter-sm">
        <div v-for="res in resources" :key="res.id" class="col-12 col-sm-6 col-md-4">
          <q-card class="kr-card-elevated q-pa-sm">
            <div class="row items-center justify-between">
              <div>
                <div class="text-weight-medium">{{ res.name }}</div>
                <div class="text-caption kr-text-secondary">{{ $label(res.resource_type) }}</div>
              </div>
              <q-badge :color="res.status === 'available' ? 'positive' : 'warning'">
                {{ $label(res.status) }}
              </q-badge>
            </div>
          </q-card>
        </div>
      </div>
    </q-card>
    </template>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { dashboardService } from 'src/services/api.service'
import StatCard from 'src/components/shared/StatCard.vue'
import EmptyState from 'src/components/shared/EmptyState.vue'

const loading = ref(false)
const summary = ref({
  today_visitors: 0,
  today_bookings: 0,
  today_transactions: 0,
  today_revenue: 0,
  month_revenue: 0,
  active_memberships: 0
})
const sportStats = ref([])
const resources = ref([])
const popularPackages = ref([])

const maxPackageCustomers = computed(() =>
  popularPackages.value.reduce((max, p) => Math.max(max, Number(p.customer_count || 0)), 0)
)

function formatRp(val) {
  return 'Rp ' + Number(val || 0).toLocaleString('id-ID')
}

async function loadDashboard() {
  loading.value = true
  try {
    const { data } = await dashboardService.getSummary()
    summary.value = data.data.summary
    sportStats.value = data.data.sport_usage_stats || []
    resources.value = data.data.resources || []
    popularPackages.value = data.data.popular_packages || []
  } finally {
    loading.value = false
  }
}

onMounted(loadDashboard)
</script>
