<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-gutter-sm q-mb-md">
      <div class="text-h5 text-weight-bold">Paket &amp; Membership</div>
      <q-btn color="primary" text-color="white" icon="add_card" label="Tambah Paket" @click="openCreatePkg" />
    </div>

    <div v-if="loading" class="column items-center justify-center q-pa-xl">
      <q-spinner-dots color="primary" size="42px" />
      <div class="text-caption kr-text-secondary q-mt-sm">Memuat paket dan data membership...</div>
    </div>

    <div v-else class="row q-col-gutter-md">
      <div class="col-12 col-md-5">
        <q-card class="kr-card q-pa-lg full-height">
          <div class="row items-center justify-between q-mb-md">
            <div class="text-subtitle1 text-weight-bold">Master Daftar Paket</div>
            <q-badge color="secondary" text-color="dark">{{ packages.length }} paket</q-badge>
          </div>
          <q-list v-if="packages.length" separator class="kr-list-scroll">
            <q-item v-for="pkg in packages" :key="pkg.id" class="q-px-none q-py-sm">
              <q-item-section>
                <q-item-label class="text-weight-medium">{{ pkg.name }}</q-item-label>
                <q-item-label caption class="kr-text-secondary">
                  {{ pkg.branch?.name ? `${pkg.branch.name} • ` : '' }}{{ pkg.sport?.name ? `${pkg.sport.name} • ` : '' }}{{ $label(pkg.package_type) }} • Rp {{ Number(pkg.price).toLocaleString('id-ID') }}
                  <span v-if="pkg.validity_days"> • {{ pkg.validity_days }} hari</span>
                  <span v-if="pkg.total_sessions"> • {{ pkg.total_sessions }} sesi</span>
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <div class="row items-center q-gutter-xs">
                  <q-toggle
                    :model-value="Boolean(pkg.is_active)"
                    color="positive"
                    dense
                    :title="pkg.is_active ? 'Aktif' : 'Nonaktif'"
                    @update:model-value="togglePkgActive(pkg, $event)"
                  />
                  <ActionMenu
                    :items="[
                      { label: 'Edit Paket', icon: 'edit', color: 'primary', action: () => openEditPkg(pkg) },
                      { label: 'Hapus Paket', icon: 'delete_outline', color: 'negative', show: isSuperAdmin, action: () => confirmDeletePkg(pkg) }
                    ]"
                  />
                </div>
              </q-item-section>
            </q-item>
          </q-list>
          <EmptyState v-else title="Belum ada paket" description="Klik Tambah Paket untuk membuat paket membership." />
        </q-card>
      </div>

      <div class="col-12 col-md-7">
        <q-card class="kr-card q-pa-lg full-height">
          <div class="row items-center justify-between q-col-gutter-sm q-mb-md">
            <div class="row items-center q-gutter-x-sm">
              <div class="text-subtitle1 text-weight-bold">Membership Pelanggan</div>
              <q-badge color="secondary" text-color="dark">{{ filteredCustomerGroups.length }} pelanggan</q-badge>
            </div>
            <q-input
              v-model="memberSearch"
              outlined
              dense
              clearable
              placeholder="Cari pelanggan..."
              style="min-width: 180px"
            >
              <template #prepend>
                <q-icon name="search" />
              </template>
            </q-input>
          </div>
          <q-list v-if="filteredCustomerGroups.length" separator class="kr-list-scroll">
            <q-item v-for="group in filteredCustomerGroups" :key="group.customer_id" class="q-px-none q-py-sm">
              <q-item-section>
                <q-item-label class="text-weight-medium">{{ group.customer_name }}</q-item-label>
                <q-item-label caption class="kr-text-secondary">
                  {{ group.customer_phone || '-' }} • {{ group.active_count }} paket aktif dari {{ group.memberships.length }} paket
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <div class="row items-center q-gutter-xs no-wrap">
                  <q-badge :color="group.active_count > 0 ? 'positive' : 'grey'">
                    {{ group.active_count > 0 ? `${group.active_count} Aktif` : 'Tidak Aktif' }}
                  </q-badge>
                  <ActionMenu
                    :items="[{ label: 'Lihat Rincian', icon: 'visibility', color: 'primary', action: () => openCustomerDetail(group) }]"
                  />
                </div>
              </q-item-section>
            </q-item>
          </q-list>
          <EmptyState v-else title="Belum ada membership pelanggan" />
        </q-card>
      </div>
    </div>

    <PackageDialog v-model="pkgOpen" :pkg="selectedPkg" @saved="loadData" />

    <q-dialog v-model="detailDialog.open">
      <q-card class="kr-card" style="width: 95vw; max-width: 520px">
        <div class="kr-dialog-header">
          <div>
            <div class="text-h6 text-weight-bold">Rincian Membership</div>
            <div class="text-caption kr-text-secondary">
              {{ detailDialog.group?.customer_name }}
              <span v-if="detailDialog.group?.customer_phone"> • {{ detailDialog.group.customer_phone }}</span>
            </div>
          </div>
          <q-btn flat round dense icon="close" v-close-popup />
        </div>

        <div class="kr-dialog-body">
          <q-list v-if="detailDialog.group?.memberships?.length" bordered separator class="rounded-borders kr-list-scroll">
            <q-item v-for="m in detailDialog.group.memberships" :key="m.id" class="q-py-sm">
              <q-item-section>
                <q-item-label class="text-weight-bold">{{ m.package?.name || '-' }}</q-item-label>
                <q-item-label caption class="kr-text-secondary">
                  {{ $label(m.package?.package_type) }} • Sisa Sesi: {{ m.remaining_sessions ?? 'Unlimited' }}
                </q-item-label>
                <q-item-label caption class="kr-text-secondary">
                  Mulai {{ formatDate(m.starts_at) }} •
                  {{ m.ends_at ? `Berakhir ${formatDate(m.ends_at)}` : 'Tanpa batas waktu' }}
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <div class="row items-center q-gutter-xs no-wrap">
                  <q-badge :color="m.status === 'active' ? 'positive' : 'grey'">{{ $label(m.status) }}</q-badge>
                  <q-toggle
                    v-if="canToggleMembership && ['active', 'cancelled'].includes(m.status)"
                    :model-value="m.status === 'active'"
                    color="positive"
                    dense
                    :disable="togglingMembershipId === m.id"
                    @update:model-value="(val) => toggleMembershipStatus(m, val)"
                  />
                  <ActionMenu
                    v-if="isSuperAdmin"
                    :items="[{ label: 'Hapus Paket', icon: 'delete_outline', color: 'negative', action: () => confirmDeleteMembership(m) }]"
                  />
                </div>
              </q-item-section>
            </q-item>
          </q-list>
        </div>

        <div class="kr-dialog-actions">
          <q-btn flat no-caps label="Tutup" v-close-popup />
        </div>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { packageService, membershipService } from 'src/services/api.service'
import { useAuthStore } from 'src/stores/auth'
import ActionMenu from 'src/components/shared/ActionMenu.vue'
import { useBusinessStore } from 'src/stores/business'
import { notify } from 'src/utils/notify'
import EmptyState from 'src/components/shared/EmptyState.vue'
import PackageDialog from './comp/PackageDialog.vue'

const $q = useQuasar()
const authStore = useAuthStore()
const businessStore = useBusinessStore()
const loading = ref(false)
const togglingMembershipId = ref(null)
const isSuperAdmin = computed(() => Boolean(authStore.user?.is_super_admin))
const canToggleMembership = computed(() =>
  Boolean(isSuperAdmin.value || businessStore.currentBusiness?.role === 'business_owner')
)
const packages = ref([])
const memberships = ref([])
const pkgOpen = ref(false)
const selectedPkg = ref(null)
const memberSearch = ref('')
const detailDialog = reactive({
  open: false,
  group: null
})

const groupedCustomers = computed(() => {
  const map = new Map()
  for (const m of memberships.value) {
    const cid = m.customer_id
    if (!map.has(cid)) {
      map.set(cid, {
        customer_id: cid,
        customer_name: m.customer?.full_name || `Pelanggan #${cid}`,
        customer_phone: m.customer?.phone || '',
        active_count: 0,
        memberships: []
      })
    }
    const group = map.get(cid)
    group.memberships.push(m)
    if (m.status === 'active') {
      group.active_count += 1
    }
  }
  return Array.from(map.values())
})

const filteredCustomerGroups = computed(() => {
  const q = (memberSearch.value || '').trim().toLowerCase()
  if (!q) return groupedCustomers.value
  return groupedCustomers.value.filter(
    (g) => g.customer_name.toLowerCase().includes(q) || g.customer_phone.toLowerCase().includes(q)
  )
})

function openCustomerDetail(group) {
  detailDialog.group = group
  detailDialog.open = true
}

async function toggleMembershipStatus(m, nextActive) {
  const nextStatus = nextActive ? 'active' : 'cancelled'
  togglingMembershipId.value = m.id
  try {
    await membershipService.updateStatus(m.id, { status: nextStatus })
    m.status = nextStatus
    notify.success(nextActive ? 'Paket pelanggan diaktifkan.' : 'Paket pelanggan dinonaktifkan.')
  } finally {
    togglingMembershipId.value = null
  }
}

function confirmDeletePkg(pkg) {
  $q.dialog({
    title: 'Hapus Master Paket',
    message: `Yakin ingin menghapus paket "${pkg.name}"?`,
    cancel: { label: 'Batal', flat: true, noCaps: true },
    ok: { label: 'Hapus', color: 'negative', noCaps: true },
    persistent: true
  }).onOk(async () => {
    await packageService.remove(pkg.id)
    notify.success('Master paket berhasil dihapus.')
    await loadData()
  })
}

function confirmDeleteMembership(m) {
  $q.dialog({
    title: 'Hapus Paket Pelanggan',
    message: `Yakin ingin menghapus paket "${m.package?.name || '-'}" milik pelanggan ini?`,
    cancel: { label: 'Batal', flat: true, noCaps: true },
    ok: { label: 'Hapus', color: 'negative', noCaps: true },
    persistent: true
  }).onOk(async () => {
    await membershipService.remove(m.id)
    notify.success('Paket pelanggan berhasil dihapus.')
    if (detailDialog.group) {
      detailDialog.group.memberships = detailDialog.group.memberships.filter((item) => item.id !== m.id)
      if (detailDialog.group.memberships.length === 0) {
        detailDialog.open = false
      }
    }
    await loadData()
  })
}

function openCreatePkg() {
  selectedPkg.value = null
  pkgOpen.value = true
}

function openEditPkg(pkg) {
  selectedPkg.value = pkg
  pkgOpen.value = true
}

function formatDate(iso) {
  if (!iso) return '-'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(iso))
}

async function togglePkgActive(pkg, val) {
  try {
    await packageService.update(pkg.id, { is_active: val })
    pkg.is_active = val
    notify.success(val ? 'Paket diaktifkan.' : 'Paket dinonaktifkan.')
  } catch (err) {
    notify.error(err, 'Gagal mengubah status paket.')
  }
}

async function loadData() {
  loading.value = true
  try {
    const [pRes, mRes] = await Promise.all([packageService.list(), membershipService.list({ per_page: 200 })])
    packages.value = pRes.data.data || []
    memberships.value = mRes.data.data.data || []
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>
