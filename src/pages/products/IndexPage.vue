<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-gutter-sm q-mb-md">
      <div class="text-h5 text-weight-bold">Produk &amp; Makanan / Minuman</div>
      <q-btn color="primary" text-color="white" icon="add" label="Tambah Produk" @click="openCreate" />
    </div>

    <div class="row q-mb-md">
      <div class="col-12 col-sm-6 col-md-4">
        <q-input
          v-model="search"
          outlined
          dense
          clearable
          placeholder="Cari nama produk..."
          bg-color="white"
        >
          <template #prepend>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>
    </div>

    <q-table
      :rows="filteredProducts"
      :columns="columns"
      row-key="id"
      :loading="loading"
      flat
      class="kr-table"
      :grid="$q.screen.xs"
    >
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
          <ActionMenu :items="[{ label: 'Edit Produk', icon: 'edit', color: 'primary', action: () => openEdit(props.row) }]" />
        </q-td>
      </template>

      <template #item="props">
        <div class="q-pa-xs col-12">
          <q-card class="kr-card q-pa-md">
            <div class="row items-start justify-between no-wrap q-gutter-sm">
              <div class="col" style="min-width: 0">
                <div class="text-subtitle1 text-weight-bold ellipsis">{{ props.row.name }}</div>
                <div class="text-caption kr-text-secondary">
                  {{ label(props.row.category) }} • Stok: {{ props.row.track_stock ? props.row.stock : 'Tidak dilacak' }}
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
                <ActionMenu :items="[{ label: 'Edit Produk', icon: 'edit', color: 'primary', action: () => openEdit(props.row) }]" />
              </div>
            </div>
          </q-card>
        </div>
      </template>
    </q-table>

    <ProductDialog v-model="dialogOpen" :product="selectedProduct" @saved="loadProducts" />
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { productService } from 'src/services/api.service'
import { label } from 'src/utils/labels'
import { notify } from 'src/utils/notify'
import ProductDialog from 'src/pages/transactions/comp/ProductDialog.vue'
import ActionMenu from 'src/components/shared/ActionMenu.vue'

const products = ref([])
const loading = ref(false)
const search = ref('')
const dialogOpen = ref(false)
const selectedProduct = ref(null)

const filteredProducts = computed(() => {
  const q = (search.value || '').toLowerCase().trim()
  if (!q) return products.value
  return products.value.filter((p) => p.name.toLowerCase().includes(q))
})

const columns = [
  { name: 'name', label: 'Nama Produk', field: 'name', align: 'left' },
  { name: 'category', label: 'Kategori', field: (r) => label(r.category), align: 'left' },
  { name: 'price', label: 'Harga', field: (r) => 'Rp ' + Number(r.price).toLocaleString('id-ID'), align: 'right' },
  { name: 'stock', label: 'Stok', field: (r) => (r.track_stock ? r.stock : 'Tidak dilacak'), align: 'right' },
  { name: 'is_active', label: 'Status', field: 'is_active', align: 'center' },
  { name: 'actions', label: 'Aksi', field: 'id', align: 'center' }
]

function openCreate() {
  selectedProduct.value = null
  dialogOpen.value = true
}

function openEdit(row) {
  selectedProduct.value = row
  dialogOpen.value = true
}

async function toggleActive(row, val) {
  try {
    await productService.update(row.id, { is_active: val })
    row.is_active = val
    notify.success(val ? 'Produk diaktifkan.' : 'Produk dinonaktifkan.')
  } catch (err) {
    notify.error(err, 'Gagal mengubah status produk.')
  }
}

async function loadProducts() {
  loading.value = true
  try {
    const { data } = await productService.list()
    products.value = data.data || []
  } finally {
    loading.value = false
  }
}

onMounted(loadProducts)
</script>
