<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-gutter-sm q-mb-md">
      <div class="text-h5 text-weight-bold">Layanan &amp; Kategori Olahraga</div>
      <div class="row q-gutter-sm">
        <q-btn outline color="primary" icon="category" label="Tambah Olahraga" @click="openCreateSport" />
        <q-btn color="primary" text-color="white" icon="add" label="Tambah Layanan" @click="openCreate" />
      </div>
    </div>

    <div class="row q-gutter-xs q-mb-md">
      <q-chip
        v-for="sp in sports"
        :key="sp.id"
        clickable
        :color="sp.is_active === false ? 'grey-3' : 'secondary'"
        :text-color="sp.is_active === false ? 'grey-7' : 'dark'"
        icon="sports"
        @click="openEditSport(sp)"
      >
        {{ sp.name }}
        <span v-if="sp.is_active === false" class="q-ml-xs text-caption">(Nonaktif)</span>
        <q-icon name="edit" size="14px" class="q-ml-xs" />
      </q-chip>
    </div>

    <q-table
      :rows="services"
      :columns="columns"
      row-key="id"
      :loading="loading"
      flat
      class="kr-table"
      :grid="$q.screen.xs"
    >
      <template #body-cell-sport="props">
        <q-td :props="props">
          <q-badge color="secondary" text-color="dark">{{ props.row.sport?.name }}</q-badge>
        </q-td>
      </template>

      <template #body-cell-is_active="props">
        <q-td :props="props">
          <q-toggle
            :model-value="Boolean(props.row.is_active)"
            color="positive"
            dense
            :label="props.row.is_active ? 'Aktif' : 'Nonaktif'"
            @update:model-value="toggleActive(props.row, $event)"
          />
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <ActionMenu :items="[{ label: 'Edit Layanan', icon: 'edit', color: 'primary', action: () => openEdit(props.row) }]" />
        </q-td>
      </template>

      <template #item="props">
        <div class="q-pa-xs col-12">
          <q-card class="kr-card q-pa-md">
            <div class="row items-start justify-between no-wrap q-gutter-sm">
              <div class="col" style="min-width: 0">
                <div class="text-subtitle1 text-weight-bold ellipsis">{{ props.row.name }}</div>
                <div class="text-caption kr-text-secondary">
                  {{ props.row.branch?.name || '-' }} • {{ props.row.sport?.name }} • {{ label(props.row.service_type) }} • {{ props.row.duration_minutes }} mnt
                </div>
                <div class="text-body2 text-weight-bold kr-accent-text q-mt-xs">
                  Rp {{ Number(props.row.price).toLocaleString('id-ID') }}
                </div>
              </div>
              <div class="row items-center no-wrap q-gutter-xs">
                <q-toggle
                  :model-value="Boolean(props.row.is_active)"
                  color="positive"
                  dense
                  :label="props.row.is_active ? 'Aktif' : 'Nonaktif'"
                  @update:model-value="toggleActive(props.row, $event)"
                />
                <ActionMenu :items="[{ label: 'Edit Layanan', icon: 'edit', color: 'primary', action: () => openEdit(props.row) }]" />
              </div>
            </div>
          </q-card>
        </div>
      </template>
    </q-table>

    <SportDialog v-model="sportOpen" :sport="selectedSport" @saved="loadAll" />
    <ServiceDialog v-model="serviceOpen" :sports="sports" :service="selectedService" @saved="loadAll" />
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { sportService, serviceApi } from 'src/services/api.service'
import { label } from 'src/utils/labels'
import { notify } from 'src/utils/notify'
import SportDialog from './comp/SportDialog.vue'
import ServiceDialog from './comp/ServiceDialog.vue'
import ActionMenu from 'src/components/shared/ActionMenu.vue'

const sports = ref([])
const services = ref([])
const loading = ref(false)
const sportOpen = ref(false)
const selectedSport = ref(null)
const serviceOpen = ref(false)
const selectedService = ref(null)

const columns = [
  { name: 'name', label: 'Nama Layanan', field: 'name', align: 'left' },
  { name: 'branch', label: 'Cabang', field: (r) => r.branch?.name || '-', align: 'left' },
  { name: 'sport', label: 'Kategori Olahraga', field: (r) => r.sport?.name, align: 'left' },
  { name: 'service_type', label: 'Tipe', field: (r) => label(r.service_type), align: 'left' },
  { name: 'duration_minutes', label: 'Durasi', field: (r) => `${r.duration_minutes} mnt`, align: 'right' },
  { name: 'price', label: 'Harga', field: (r) => 'Rp ' + Number(r.price).toLocaleString('id-ID'), align: 'right' },
  { name: 'is_active', label: 'Status', field: 'is_active', align: 'center' },
  { name: 'actions', label: 'Aksi', field: 'id', align: 'center' }
]

function openCreateSport() {
  selectedSport.value = null
  sportOpen.value = true
}

function openEditSport(sp) {
  selectedSport.value = sp
  sportOpen.value = true
}

function openCreate() {
  selectedService.value = null
  serviceOpen.value = true
}

function openEdit(row) {
  selectedService.value = row
  serviceOpen.value = true
}

async function toggleActive(row, val) {
  try {
    await serviceApi.update(row.id, { is_active: val })
    row.is_active = val
    notify.success(val ? 'Layanan diaktifkan.' : 'Layanan dinonaktifkan.')
  } catch (err) {
    notify.error(err, 'Gagal mengubah status layanan.')
  }
}

async function loadAll() {
  loading.value = true
  try {
    const [sp, sv] = await Promise.all([sportService.list(), serviceApi.list()])
    sports.value = sp.data.data || []
    services.value = sv.data.data || []
  } finally {
    loading.value = false
  }
}

onMounted(loadAll)
</script>
