<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-gutter-sm q-mb-md">
      <div class="text-h5 text-weight-bold">Pelanggan</div>
      <q-btn color="primary" text-color="white" icon="person_add" label="Tambah Pelanggan" @click="openCreate" />
    </div>

    <q-table
      :rows="customers"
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
            :model-value="props.row.status === 'active'"
            color="positive"
            dense
            :label="props.row.status === 'active' ? 'Aktif' : $label(props.row.status)"
            @update:model-value="toggleActive(props.row, $event)"
          />
        </q-td>
      </template>
      <template #body-cell-actions="props">
        <q-td :props="props">
          <ActionMenu :items="customerActions(props.row)" />
        </q-td>
      </template>
      <template #item="props">
        <div class="q-pa-xs col-12">
          <q-card class="kr-card q-pa-md">
            <div class="row items-start justify-between no-wrap q-gutter-sm">
              <div class="col" style="min-width: 0">
                <div class="text-subtitle1 text-weight-bold ellipsis">{{ props.row.customer?.full_name || '-' }}</div>
                <div class="text-caption kr-text-secondary ellipsis">
                  {{ props.row.member_code }} • {{ props.row.customer?.phone || '-' }}
                </div>
              </div>
              <div class="row items-center no-wrap q-gutter-xs">
                <q-toggle
                  :model-value="props.row.status === 'active'"
                  color="positive"
                  dense
                  :label="props.row.status === 'active' ? 'Aktif' : $label(props.row.status)"
                  @update:model-value="toggleActive(props.row, $event)"
                />
                <ActionMenu :items="customerActions(props.row)" />
              </div>
            </div>
          </q-card>
        </div>
      </template>
    </q-table>

    <CustomerDialog v-model="dialogOpen" :customer="selectedCustomer" @saved="loadCustomers" />
    <CustomerDetailDialog v-model="detailOpen" :customer-id="selectedCustomerId" />
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { customerService } from 'src/services/api.service'
import { notify } from 'src/utils/notify'
import CustomerDialog from './comp/CustomerDialog.vue'
import CustomerDetailDialog from './comp/CustomerDetailDialog.vue'
import ActionMenu from 'src/components/shared/ActionMenu.vue'

const customers = ref([])
const loading = ref(false)
const dialogOpen = ref(false)
const selectedCustomer = ref(null)
const detailOpen = ref(false)
const selectedCustomerId = ref(null)

const columns = [
  { name: 'member_code', label: 'Kode', field: 'member_code', align: 'left' },
  { name: 'name', label: 'Nama', field: (r) => r.customer?.full_name, align: 'left' },
  { name: 'phone', label: 'Telepon', field: (r) => r.customer?.phone || '-', align: 'left' },
  { name: 'status', label: 'Status', field: 'status', align: 'center' },
  { name: 'actions', label: 'Aksi', field: 'customer_id', align: 'right' }
]

function openCreate() {
  selectedCustomer.value = null
  dialogOpen.value = true
}

function openEdit(row) {
  selectedCustomer.value = row
  dialogOpen.value = true
}

async function toggleActive(row, nextActive) {
  const nextStatus = nextActive ? 'active' : 'inactive'
  try {
    await customerService.updateStatus(row.customer_id, { status: nextStatus })
    row.status = nextStatus
    notify.success(`Pelanggan ${row.customer?.full_name || ''} ${nextActive ? 'diaktifkan' : 'dinonaktifkan'}.`)
  } catch {
    await loadCustomers()
  }
}

async function loadCustomers() {
  loading.value = true
  try {
    const { data } = await customerService.list()
    customers.value = data.data.data || []
  } finally {
    loading.value = false
  }
}

function openDetail(customerId) {
  selectedCustomerId.value = customerId
  detailOpen.value = true
}

function customerActions(row) {
  return [
    { label: 'Edit', icon: 'edit', color: 'primary', action: () => openEdit(row) },
    { label: 'Detail', icon: 'visibility', color: 'grey-8', action: () => openDetail(row.customer_id) }
  ]
}

onMounted(loadCustomers)
</script>
