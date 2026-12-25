<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-gutter-sm q-mb-md">
      <div class="text-h5 text-weight-bold">Fasilitas / Resource</div>
      <q-btn color="primary" text-color="white" icon="add" label="Tambah Fasilitas" @click="openCreate" />
    </div>

    <q-table
      :rows="resources"
      :columns="columns"
      row-key="id"
      :loading="loading"
      flat
      class="kr-table"
      :grid="$q.screen.xs"
    >
      <template #body-cell-status="props">
        <q-td :props="props">
          <q-toggle
            :model-value="props.row.status === 'available'"
            color="positive"
            dense
            :label="props.row.status === 'available' ? 'Aktif' : label(props.row.status)"
            @update:model-value="toggleActive(props.row, $event)"
          />
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <ActionMenu :items="[{ label: 'Edit Fasilitas', icon: 'edit', color: 'primary', action: () => openEdit(props.row) }]" />
        </q-td>
      </template>

      <template #item="props">
        <div class="q-pa-xs col-12">
          <q-card class="kr-card q-pa-md">
            <div class="row items-start justify-between no-wrap q-gutter-sm">
              <div class="col" style="min-width: 0">
                <div class="text-subtitle1 text-weight-bold ellipsis">{{ props.row.name }}</div>
                <div class="text-caption kr-text-secondary">
                  {{ props.row.branch?.name || '-' }} • {{ props.row.sport?.name || 'Umum' }} • {{ label(props.row.resource_type) }}
                </div>
              </div>
              <div class="row items-center no-wrap q-gutter-xs">
                <q-toggle
                  :model-value="props.row.status === 'available'"
                  color="positive"
                  dense
                  :label="props.row.status === 'available' ? 'Aktif' : label(props.row.status)"
                  @update:model-value="toggleActive(props.row, $event)"
                />
                <ActionMenu :items="[{ label: 'Edit Fasilitas', icon: 'edit', color: 'primary', action: () => openEdit(props.row) }]" />
              </div>
            </div>
          </q-card>
        </div>
      </template>
    </q-table>

    <ResourceDialog v-model="dialogOpen" :resource="selectedResource" @saved="loadResources" />
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { resourceService } from 'src/services/api.service'
import { label } from 'src/utils/labels'
import { notify } from 'src/utils/notify'
import ResourceDialog from './comp/ResourceDialog.vue'
import ActionMenu from 'src/components/shared/ActionMenu.vue'

const resources = ref([])
const loading = ref(false)
const dialogOpen = ref(false)
const selectedResource = ref(null)

const columns = [
  { name: 'name', label: 'Nama Fasilitas', field: 'name', align: 'left' },
  { name: 'branch', label: 'Cabang', field: (r) => r.branch?.name, align: 'left' },
  { name: 'sport', label: 'Olahraga', field: (r) => r.sport?.name || '-', align: 'left' },
  { name: 'resource_type', label: 'Jenis', field: (r) => label(r.resource_type), align: 'left' },
  { name: 'status', label: 'Status', field: 'status', align: 'center' },
  { name: 'actions', label: 'Aksi', field: 'id', align: 'right' }
]

function openCreate() {
  selectedResource.value = null
  dialogOpen.value = true
}

function openEdit(row) {
  selectedResource.value = row
  dialogOpen.value = true
}

async function toggleActive(row, nextActive) {
  const nextStatus = nextActive ? 'available' : 'inactive'
  try {
    await resourceService.update(row.id, { status: nextStatus })
    row.status = nextStatus
    notify.success(`Fasilitas ${row.name} ${nextActive ? 'diaktifkan' : 'dinonaktifkan'}.`)
  } catch {
    await loadResources()
  }
}

async function loadResources() {
  loading.value = true
  try {
    const { data } = await resourceService.list()
    resources.value = data.data || []
  } finally {
    loading.value = false
  }
}

onMounted(loadResources)
</script>
