<template>
  <q-page class="q-pa-md q-pa-md-lg">
    <div class="row items-center justify-between q-col-gutter-sm q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold">Kelola Usaha (Super Admin)</div>
        <div class="text-body2 kr-text-secondary">
          Aktifkan, nonaktifkan, atau perpanjang masa trial usaha yang terdaftar.
        </div>
      </div>
      <q-btn
        outline
        no-caps
        color="dark"
        icon="refresh"
        label="Muat Ulang"
        :loading="loading"
        @click="loadAll"
      />
    </div>

    <!-- Ringkasan -->
    <div class="row q-col-gutter-sm q-mb-md">
      <div class="col-6 col-sm-3">
        <q-card flat class="kr-card q-pa-sm">
          <div class="text-caption kr-text-secondary">Total Usaha</div>
          <div class="text-h6 text-weight-bold q-mt-xs">{{ stats.total || 0 }}</div>
        </q-card>
      </div>
      <div class="col-6 col-sm-3">
        <q-card flat class="kr-card q-pa-sm">
          <div class="text-caption kr-text-secondary">Aktif Berlangganan</div>
          <div class="text-h6 text-weight-bold text-positive q-mt-xs">
            {{ stats.by_subscription_status?.active || 0 }}
          </div>
        </q-card>
      </div>
      <div class="col-6 col-sm-3">
        <q-card flat class="kr-card q-pa-sm">
          <div class="text-caption kr-text-secondary">Masa Trial</div>
          <div class="text-h6 text-weight-bold text-amber-9 q-mt-xs">
            {{ stats.by_subscription_status?.trial || 0 }}
          </div>
        </q-card>
      </div>
      <div class="col-6 col-sm-3">
        <q-card flat class="kr-card q-pa-sm">
          <div class="text-caption kr-text-secondary">Berakhir / Nonaktif</div>
          <div class="text-h6 text-weight-bold text-negative q-mt-xs">
            {{ stats.by_subscription_status?.expired || 0 }}
          </div>
        </q-card>
      </div>
    </div>

    <!-- Filter & Search -->
    <q-card flat class="kr-card q-pa-md q-mb-md">
      <div class="row q-col-gutter-sm items-center">
        <div class="col-12 col-sm-6 col-md-5">
          <q-input
            v-model="filters.search"
            outlined
            dense
            clearable
            debounce="350"
            placeholder="Cari nama usaha, slug, atau email..."
            @update:model-value="loadBusinesses(1)"
          >
            <template #prepend>
              <q-icon name="search" />
            </template>
          </q-input>
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <q-select
            v-model="filters.status"
            :options="statusFilterOptions"
            emit-value
            map-options
            outlined
            dense
            label="Filter Status"
            @update:model-value="loadBusinesses(1)"
          />
        </div>
      </div>
    </q-card>

    <!-- Loading -->
    <q-card v-if="loading" flat class="kr-card q-pa-xl text-center">
      <q-spinner-dots color="primary" size="40px" />
      <div class="text-body2 kr-text-secondary q-mt-sm">Memuat daftar usaha...</div>
    </q-card>

    <!-- Empty -->
    <q-card v-else-if="businesses.length === 0" flat class="kr-card q-pa-xl text-center">
      <q-icon name="storefront" size="48px" color="grey-5" />
      <div class="text-subtitle1 text-weight-bold q-mt-sm">Belum ada usaha ditemukan</div>
      <div class="text-caption kr-text-secondary">Ubah kata kunci pencarian atau filter status.</div>
    </q-card>

    <!-- Desktop Table -->
    <q-card v-else-if="!$q.screen.lt.md" flat class="kr-card overflow-hidden">
      <q-table
        flat
        class="kr-table"
        :rows="businesses"
        :columns="columns"
        row-key="id"
        hide-pagination
        :rows-per-page-options="[0]"
      >
        <template #body-cell-name="props">
          <q-td :props="props">
            <div class="text-weight-bold">{{ props.row.name }}</div>
            <div class="text-caption kr-text-secondary">
              {{ props.row.email || '-' }} · {{ props.row.phone || '-' }}
            </div>
          </q-td>
        </template>

        <template #body-cell-subscription_status="props">
          <q-td :props="props">
            <q-badge :color="statusColor(props.row)" class="q-px-sm q-py-xs">
              {{ statusText(props.row) }}
            </q-badge>
          </q-td>
        </template>

        <template #body-cell-trial_ends_at="props">
          <q-td :props="props">
            <div v-if="props.row.subscription_status === 'trial'">
              <div>{{ formatDate(props.row.trial_ends_at) }}</div>
              <div class="text-caption kr-text-secondary">
                Sisa {{ props.row.trial_days_remaining }} hari
              </div>
            </div>
            <span v-else class="kr-text-secondary">-</span>
          </q-td>
        </template>

        <template #body-cell-udev_sync="props">
          <q-td :props="props">
            <div class="row items-center no-wrap q-gutter-xs">
              <q-badge
                :color="props.row.udev_sync?.synced ? 'positive' : 'grey-7'"
                class="q-px-sm q-py-xs"
              >
                <q-icon
                  :name="props.row.udev_sync?.synced ? 'cloud_done' : 'cloud_off'"
                  size="13px"
                  class="q-mr-xs"
                />
                {{ props.row.udev_sync?.synced ? 'Tersinkron' : 'Belum Sync' }}
                <q-tooltip v-if="props.row.udev_sync?.synced">
                  ID UDEV: {{ props.row.udev_sync.external_customer_id }}
                  ({{ formatDate(props.row.udev_sync.synced_at) }})
                </q-tooltip>
                <q-tooltip v-else-if="props.row.udev_sync?.last_error">
                  {{ props.row.udev_sync.last_error }}
                </q-tooltip>
              </q-badge>
              <q-btn
                v-if="!props.row.udev_sync?.synced"
                outline
                dense
                no-caps
                size="sm"
                color="dark"
                icon="cloud_sync"
                label="Sync UDEV"
                :loading="syncingId === props.row.id"
                @click="handleSyncUdev(props.row)"
              />
            </div>
          </q-td>
        </template>

        <template #body-cell-is_active="props">
          <q-td :props="props">
            <q-toggle
              :model-value="props.row.is_active"
              color="positive"
              :disable="togglingId === props.row.id"
              @update:model-value="(val) => handleToggleActive(props.row, val)"
            />
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td :props="props" class="text-right">
            <ActionMenu :items="businessActions(props.row)" />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Mobile Card List -->
    <div v-else class="q-gutter-y-sm">
      <q-card v-for="biz in businesses" :key="biz.id" flat class="kr-card q-pa-md">
        <div class="row items-start justify-between no-wrap q-gutter-x-sm">
          <div class="col" style="min-width: 0">
            <div class="text-subtitle1 text-weight-bold ellipsis">{{ biz.name }}</div>
            <div class="text-caption kr-text-secondary ellipsis">{{ biz.email || '-' }}</div>
            <div class="text-caption kr-text-secondary">{{ biz.phone || '-' }} · {{ biz.branches_count }} cabang</div>
          </div>
          <div class="row items-center no-wrap q-gutter-xs">
            <q-toggle
              :model-value="biz.is_active"
              color="positive"
              :disable="togglingId === biz.id"
              @update:model-value="(val) => handleToggleActive(biz, val)"
            />
            <ActionMenu :items="businessActions(biz)" />
          </div>
        </div>

        <div class="row items-center justify-between q-mt-sm">
          <q-badge :color="statusColor(biz)" class="q-px-sm q-py-xs">
            {{ statusText(biz) }}
          </q-badge>
          <span v-if="biz.subscription_status === 'trial'" class="text-caption kr-text-secondary">
            Sisa {{ biz.trial_days_remaining }} hari ({{ formatDate(biz.trial_ends_at) }})
          </span>
        </div>

        <q-separator class="q-my-sm" />

        <div class="row items-center justify-between q-gutter-xs">
          <q-badge
            :color="biz.udev_sync?.synced ? 'positive' : 'grey-7'"
            class="q-px-sm q-py-xs"
          >
            <q-icon
              :name="biz.udev_sync?.synced ? 'cloud_done' : 'cloud_off'"
              size="13px"
              class="q-mr-xs"
            />
            {{ biz.udev_sync?.synced ? 'Tersinkron UDEV' : 'Belum Sync UDEV' }}
          </q-badge>

          <q-btn
            v-if="!biz.udev_sync?.synced"
            unelevated
            dense
            no-caps
            size="sm"
            color="dark"
            icon="cloud_sync"
            label="Sync ke UDEV"
            class="q-px-sm"
            :loading="syncingId === biz.id"
            @click="handleSyncUdev(biz)"
          />
          <span v-else class="text-caption kr-text-secondary">
            {{ biz.udev_sync?.external_customer_id }}
          </span>
        </div>
      </q-card>
    </div>

    <!-- Pagination -->
    <div v-if="pagination.lastPage > 1" class="row justify-center q-mt-md">
      <q-pagination
        v-model="pagination.page"
        :max="pagination.lastPage"
        direction-links
        color="dark"
        @update:model-value="loadBusinesses"
      />
    </div>

    <!-- Dialog Atur Langganan -->
    <q-dialog v-model="subDialog.open">
      <q-card class="kr-card" style="width: 100%; max-width: 440px">
        <q-card-section class="row items-center justify-between q-pb-sm">
          <div>
            <div class="text-subtitle1 text-weight-bold">Atur Status Langganan</div>
            <div class="text-caption kr-text-secondary">{{ subDialog.business?.name }}</div>
          </div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>

        <q-card-section class="q-gutter-y-md">
          <q-select
            v-model="subDialog.branchId"
            :options="targetOptions(subDialog.business)"
            emit-value
            map-options
            outlined
            dense
            label="Pilih Cabang"
            @update:model-value="onSubBranchChange"
          />

          <q-select
            v-model="subDialog.form.subscription_status"
            :options="subscriptionOptions"
            emit-value
            map-options
            outlined
            dense
            label="Status Langganan"
          />

          <q-input
            v-if="subDialog.form.subscription_status === 'trial'"
            v-model="subDialog.form.trial_ends_at"
            outlined
            dense
            type="date"
            label="Tanggal Berakhir Trial"
          />

          <q-toggle
            v-model="subDialog.form.is_active"
            color="positive"
            :label="subDialog.branchId ? 'Cabang Aktif (Dapat Diakses)' : 'Usaha Aktif (Dapat Diakses)'"
          />
        </q-card-section>

        <q-card-actions align="right" class="q-pa-md q-pt-none">
          <q-btn flat no-caps label="Batal" v-close-popup />
          <q-btn
            unelevated
            no-caps
            color="dark"
            label="Simpan"
            :loading="subDialog.saving"
            @click="saveSubscription"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Dialog Perpanjang Trial -->
    <q-dialog v-model="extendDialog.open">
      <q-card class="kr-card" style="width: 100%; max-width: 400px">
        <q-card-section class="row items-center justify-between q-pb-sm">
          <div>
            <div class="text-subtitle1 text-weight-bold">Perpanjang Masa Trial</div>
            <div class="text-caption kr-text-secondary">{{ extendDialog.business?.name }}</div>
          </div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>

        <q-card-section class="q-gutter-y-md">
          <q-select
            v-model="extendDialog.branchId"
            :options="targetOptions(extendDialog.business)"
            emit-value
            map-options
            outlined
            dense
            label="Pilih Cabang"
          />

          <div class="row q-gutter-xs">
            <q-btn
              v-for="preset in [3, 7, 14, 30]"
              :key="preset"
              outline
              dense
              no-caps
              :color="extendDialog.days === preset ? 'positive' : 'grey-7'"
              :label="`+${preset} Hari`"
              @click="extendDialog.days = preset"
            />
          </div>

          <q-input
            v-model.number="extendDialog.days"
            outlined
            dense
            type="number"
            min="1"
            max="365"
            label="Jumlah Hari Tambahan"
          />
        </q-card-section>

        <q-card-actions align="right" class="q-pa-md q-pt-none">
          <q-btn flat no-caps label="Batal" v-close-popup />
          <q-btn
            unelevated
            no-caps
            color="dark"
            label="Perpanjang"
            :loading="extendDialog.saving"
            @click="saveExtendTrial"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Dialog Detail Usaha -->
    <q-dialog v-model="detailDialog.open">
      <q-card class="kr-card" style="width: 100%; max-width: 600px">
        <q-card-section class="row items-center justify-between q-pb-sm">
          <div class="text-subtitle1 text-weight-bold">Detail Usaha</div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>

        <q-card-section v-if="detailDialog.loading" class="q-pa-lg text-center">
          <q-spinner-dots color="primary" size="36px" />
        </q-card-section>

        <q-card-section v-else-if="detailDialog.data" class="q-gutter-y-md scroll" style="max-height: 70vh">
          <div>
            <div class="text-subtitle1 text-weight-bold">{{ detailDialog.data.business.name }}</div>
            <div class="text-caption kr-text-secondary">
              {{ detailDialog.data.business.email || '-' }} · {{ detailDialog.data.business.phone || '-' }}
            </div>
            <div class="text-caption kr-text-secondary q-mt-xs">
              {{ detailDialog.data.business.address || 'Alamat belum diisi' }}
            </div>
            <div class="row items-center justify-between q-gutter-xs q-mt-sm">
              <div class="row items-center q-gutter-xs">
                <q-badge
                  :color="detailDialog.data.business.udev_sync?.synced ? 'positive' : 'grey-7'"
                  class="q-px-sm q-py-xs"
                >
                  <q-icon
                    :name="detailDialog.data.business.udev_sync?.synced ? 'cloud_done' : 'cloud_off'"
                    size="13px"
                    class="q-mr-xs"
                  />
                  {{ detailDialog.data.business.udev_sync?.synced ? 'Tersinkron ke UDEV' : 'Belum Sync ke UDEV' }}
                </q-badge>
                <span class="text-caption kr-text-secondary">
                  {{ detailDialog.data.business.udev_sync?.external_customer_id }}
                </span>
              </div>
              <q-btn
                v-if="!detailDialog.data.business.udev_sync?.synced"
                unelevated
                dense
                no-caps
                size="sm"
                color="dark"
                icon="cloud_sync"
                label="Sync ke UDEV"
                class="q-px-sm"
                :loading="syncingId === detailDialog.data.business.id"
                @click="handleSyncUdev(detailDialog.data.business)"
              />
            </div>
            <div
              v-if="!detailDialog.data.business.udev_sync?.synced && detailDialog.data.business.udev_sync?.last_error"
              class="text-caption text-negative q-mt-xs"
            >
              Catatan sync terakhir: {{ detailDialog.data.business.udev_sync.last_error }}
            </div>
          </div>

          <div>
            <div class="text-caption text-weight-bold kr-text-secondary q-mb-xs">
              CABANG ({{ detailDialog.data.branches?.length || 0 }})
            </div>
            <q-list bordered separator class="rounded-borders">
              <q-item v-for="br in detailDialog.data.branches" :key="br.id">
                <q-item-section>
                  <q-item-label class="text-weight-medium">{{ br.name }} ({{ br.code }})</q-item-label>
                  <q-item-label caption class="kr-text-secondary">
                    {{ br.subscription_status === 'trial' ? `Trial • Sisa ${br.trial_days_remaining} hari (${formatDate(br.trial_ends_at)})` : br.subscription_status === 'active' ? 'Langganan Aktif' : 'Berakhir' }}
                  </q-item-label>
                </q-item-section>
                <q-item-section side>
                  <div class="row items-center q-gutter-xs no-wrap">
                    <q-btn
                      flat
                      dense
                      no-caps
                      size="sm"
                      color="dark"
                      icon="tune"
                      @click="openSubscriptionDialog(detailDialog.data.business, br.id)"
                    >
                      <q-tooltip>Atur Langganan Cabang</q-tooltip>
                    </q-btn>
                    <q-btn
                      flat
                      dense
                      no-caps
                      size="sm"
                      color="positive"
                      label="+7h Trial"
                      @click="extendBranchTrial(detailDialog.data.business.id, br, 7)"
                    />
                    <q-toggle
                      :model-value="Boolean(br.is_active)"
                      color="positive"
                      dense
                      @update:model-value="(val) => toggleBranchActive(detailDialog.data.business.id, br, val)"
                    />
                  </div>
                </q-item-section>
              </q-item>
            </q-list>
          </div>

          <div>
            <div class="text-caption text-weight-bold kr-text-secondary q-mb-xs">
              STAF &amp; PEMILIK ({{ detailDialog.data.staff?.length || 0 }})
            </div>
            <q-list bordered separator class="rounded-borders">
              <q-item v-for="st in detailDialog.data.staff" :key="st.user_id" dense>
                <q-item-section>
                  <q-item-label>{{ st.user_name }}</q-item-label>
                  <q-item-label caption>{{ st.user_email }} · {{ st.role_name }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-badge :color="st.is_active ? 'positive' : 'grey'">
                    {{ st.is_active ? 'Aktif' : 'Nonaktif' }}
                  </q-badge>
                </q-item-section>
              </q-item>
            </q-list>
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { api } from 'src/boot/axios'
import { useAuthStore } from 'src/stores/auth'
import { notify } from 'src/utils/notify'
import ActionMenu from 'src/components/shared/ActionMenu.vue'

const authStore = useAuthStore()

function businessActions(biz) {
  const items = [
    { label: 'Atur Langganan', icon: 'tune', color: 'dark', action: () => openSubscriptionDialog(biz) },
    { label: 'Perpanjang Trial', icon: 'more_time', color: 'positive', action: () => openExtendDialog(biz) },
    { label: 'Lihat Detail', icon: 'visibility', color: 'grey-8', action: () => openDetailDialog(biz) }
  ]
  if (!biz.udev_sync?.synced) {
    items.splice(2, 0, {
      label: 'Sync ke UDEV',
      icon: 'cloud_sync',
      color: 'primary',
      action: () => handleSyncUdev(biz)
    })
  }
  return items
}
const loading = ref(false)
const togglingId = ref(null)
const syncingId = ref(null)
const businesses = ref([])
const stats = ref({})

const filters = reactive({
  search: '',
  status: null
})

const pagination = reactive({
  page: 1,
  lastPage: 1
})

const statusFilterOptions = [
  { label: 'Semua Status', value: null },
  { label: 'Trial', value: 'trial' },
  { label: 'Aktif', value: 'active' },
  { label: 'Berakhir', value: 'expired' }
]

const subscriptionOptions = [
  { label: 'Trial', value: 'trial' },
  { label: 'Aktif (Langganan)', value: 'active' },
  { label: 'Berakhir (Expired)', value: 'expired' }
]

const columns = [
  { name: 'name', label: 'Usaha', field: 'name', align: 'left' },
  { name: 'branches_count', label: 'Cabang', field: 'branches_count', align: 'center' },
  { name: 'subscription_status', label: 'Status', field: 'subscription_status', align: 'left' },
  { name: 'trial_ends_at', label: 'Batas Trial', field: 'trial_ends_at', align: 'left' },
  { name: 'udev_sync', label: 'UDEV', field: 'udev_sync', align: 'left' },
  { name: 'is_active', label: 'Aktif', field: 'is_active', align: 'center' },
  { name: 'actions', label: 'Aksi', field: 'actions', align: 'right' }
]

const subDialog = reactive({
  open: false,
  saving: false,
  business: null,
  branchId: null,
  form: {
    subscription_status: 'active',
    trial_ends_at: '',
    is_active: true
  }
})

const extendDialog = reactive({
  open: false,
  saving: false,
  business: null,
  branchId: null,
  days: 7
})

const detailDialog = reactive({
  open: false,
  loading: false,
  data: null
})

function statusColor(biz) {
  if (!biz.is_active) return 'negative'
  if (biz.subscription_status === 'active') return 'positive'
  if (biz.subscription_status === 'expired') return 'negative'
  return 'warning'
}

function statusText(biz) {
  if (!biz.is_active) return 'Nonaktif'
  if (biz.subscription_status === 'active') return 'Aktif'
  if (biz.subscription_status === 'expired') return 'Berakhir'
  return 'Trial'
}

function formatDate(iso) {
  if (!iso) return '-'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(iso))
}

async function loadStats() {
  const { data } = await api.get('/super-admin/businesses/stats')
  stats.value = data.data || {}
}

async function loadBusinesses(page = pagination.page) {
  loading.value = true
  try {
    pagination.page = page
    const { data } = await api.get('/super-admin/businesses', {
      params: {
        page,
        per_page: 15,
        search: filters.search || undefined,
        status: filters.status || undefined
      }
    })
    const paginated = data.data
    businesses.value = paginated.data || []
    pagination.lastPage = paginated.last_page || 1
  } finally {
    loading.value = false
  }
}

async function loadAll() {
  await Promise.all([loadStats(), loadBusinesses(pagination.page)])
}

async function handleToggleActive(biz, nextVal) {
  togglingId.value = biz.id
  try {
    await api.put(`/super-admin/businesses/${biz.id}/toggle-active`, {
      is_active: nextVal
    })
    notify.success(`Usaha ${biz.name} berhasil ${nextVal ? 'diaktifkan' : 'dinonaktifkan'}.`)
    await loadAll()
    authStore.fetchMe().catch(() => {})
  } finally {
    togglingId.value = null
  }
}

async function handleSyncUdev(biz) {
  syncingId.value = biz.id
  try {
    const { data } = await api.post(`/super-admin/businesses/${biz.id}/sync-udev`)
    notify.success(data.message || `Usaha ${biz.name} berhasil disinkronkan ke UDEV.`)
    await loadBusinesses(pagination.page)
    if (detailDialog.open && detailDialog.data?.business?.id === biz.id) {
      const detailRes = await api.get(`/super-admin/businesses/${biz.id}`)
      detailDialog.data = detailRes.data.data
    }
  } catch (err) {
    await loadBusinesses(pagination.page)
    if (detailDialog.open && detailDialog.data?.business?.id === biz.id) {
      const detailRes = await api.get(`/super-admin/businesses/${biz.id}`)
      detailDialog.data = detailRes.data.data
    }
    notify.error(err, `Gagal sinkronisasi usaha ${biz.name} ke UDEV.`)
  } finally {
    syncingId.value = null
  }
}

function targetOptions(biz) {
  const branches = biz?.branches || detailDialog.data?.branches || []
  return [
    { label: 'Usaha Induk (Global)', value: null },
    ...branches.map((b) => ({ label: `${b.name} (${b.code})`, value: b.id }))
  ]
}

function syncSubFormFromTarget() {
  const biz = subDialog.business
  if (!biz) return
  const branches = biz.branches || detailDialog.data?.branches || []
  const target = subDialog.branchId
    ? branches.find((b) => b.id === subDialog.branchId) || biz
    : biz
  subDialog.form.subscription_status = target.subscription_status || 'trial'
  subDialog.form.trial_ends_at = target.trial_ends_at ? target.trial_ends_at.slice(0, 10) : ''
  subDialog.form.is_active = Boolean(target.is_active)
}

function onSubBranchChange() {
  syncSubFormFromTarget()
}

function openSubscriptionDialog(biz, presetBranchId = undefined) {
  subDialog.business = biz
  const branches = biz?.branches || detailDialog.data?.branches || []
  subDialog.branchId =
    presetBranchId !== undefined ? presetBranchId : (branches[0]?.id ?? null)
  syncSubFormFromTarget()
  subDialog.open = true
}

async function saveSubscription() {
  if (!subDialog.business) return
  subDialog.saving = true
  const payload = {
    subscription_status: subDialog.form.subscription_status,
    trial_ends_at:
      subDialog.form.subscription_status === 'trial' && subDialog.form.trial_ends_at
        ? subDialog.form.trial_ends_at
        : null,
    is_active: subDialog.form.is_active
  }
  try {
    const url = subDialog.branchId
      ? `/super-admin/businesses/${subDialog.business.id}/branches/${subDialog.branchId}/subscription`
      : `/super-admin/businesses/${subDialog.business.id}/subscription`
    await api.put(url, payload)
    notify.success(subDialog.branchId ? 'Status langganan cabang berhasil diperbarui.' : 'Status langganan usaha berhasil diperbarui.')
    subDialog.open = false
    await loadAll()
    if (detailDialog.open && detailDialog.data?.business?.id === subDialog.business.id) {
      const { data } = await api.get(`/super-admin/businesses/${subDialog.business.id}`)
      detailDialog.data = data.data
    }
    authStore.fetchMe().catch(() => {})
  } finally {
    subDialog.saving = false
  }
}

function openExtendDialog(biz, presetBranchId = undefined) {
  extendDialog.business = biz
  const branches = biz?.branches || detailDialog.data?.branches || []
  extendDialog.branchId =
    presetBranchId !== undefined ? presetBranchId : (branches[0]?.id ?? null)
  extendDialog.days = 7
  extendDialog.open = true
}

async function saveExtendTrial() {
  if (!extendDialog.business) return
  extendDialog.saving = true
  try {
    const url = extendDialog.branchId
      ? `/super-admin/businesses/${extendDialog.business.id}/branches/${extendDialog.branchId}/trial/extend`
      : `/super-admin/businesses/${extendDialog.business.id}/trial/extend`
    await api.post(url, {
      days: Number(extendDialog.days) || 3
    })
    notify.success(`Masa trial diperpanjang ${extendDialog.days} hari.`)
    extendDialog.open = false
    await loadAll()
    if (detailDialog.open && detailDialog.data?.business?.id === extendDialog.business.id) {
      const { data } = await api.get(`/super-admin/businesses/${extendDialog.business.id}`)
      detailDialog.data = data.data
    }
    authStore.fetchMe().catch(() => {})
  } finally {
    extendDialog.saving = false
  }
}

async function openDetailDialog(biz) {
  detailDialog.open = true
  detailDialog.loading = true
  detailDialog.data = null
  try {
    const { data } = await api.get(`/super-admin/businesses/${biz.id}`)
    detailDialog.data = data.data
  } finally {
    detailDialog.loading = false
  }
}

async function toggleBranchActive(businessId, br, nextVal) {
  await api.put(`/super-admin/businesses/${businessId}/branches/${br.id}/toggle-active`, {
    is_active: nextVal
  })
  notify.success(`Cabang ${br.name} berhasil ${nextVal ? 'diaktifkan' : 'dinonaktifkan'}.`)
  const { data } = await api.get(`/super-admin/businesses/${businessId}`)
  detailDialog.data = data.data
  authStore.fetchMe().catch(() => {})
}

async function extendBranchTrial(businessId, br, days) {
  await api.post(`/super-admin/businesses/${businessId}/branches/${br.id}/trial/extend`, { days })
  notify.success(`Masa trial cabang ${br.name} diperpanjang ${days} hari.`)
  const { data } = await api.get(`/super-admin/businesses/${businessId}`)
  detailDialog.data = data.data
  authStore.fetchMe().catch(() => {})
}

onMounted(() => {
  loadAll()
})
</script>
