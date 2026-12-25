<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 480px">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">{{ isEdit ? 'Edit Produk' : 'Tambah Makanan / Minuman' }}</div>
          <div class="text-caption kr-text-secondary">Produk kantin, minuman, atau merchandise arena</div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </div>

      <q-form @submit.prevent="submit">
        <div class="kr-dialog-body q-gutter-y-md">
          <q-select
            v-if="!businessStore.selectedBranchId"
            v-model="form.branch_id"
            :options="businessStore.availableBranches.map((b) => ({ label: b.name, value: b.id }))"
            emit-value
            map-options
            label="Cabang"
            outlined
            dense
            required
          />
          <q-input v-model="form.name" label="Nama Produk (misal: Air Mineral, Isotonic)" outlined dense required />
          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-6">
              <q-select
                v-model="form.category"
                :options="catOptions"
                emit-value
                map-options
                label="Kategori"
                outlined
                dense
              />
            </div>
            <div class="col-12 col-sm-6">
              <CurrencyInput v-model="form.price" label="Harga Jual (Rp)" outlined dense required />
            </div>
          </div>

          <div class="row q-col-gutter-sm items-center">
            <div class="col-6">
              <q-input v-model.number="form.stock" type="number" min="0" label="Stok Saat Ini" outlined dense :disable="!form.track_stock" />
            </div>
            <div class="col-6">
              <q-checkbox v-model="form.track_stock" dense label="Lacak Stok" />
            </div>
          </div>

          <div v-if="isEdit" class="kr-card-elevated q-pa-sm q-px-md row items-center justify-between">
            <span class="text-body2 text-weight-medium">Status Produk</span>
            <q-toggle v-model="form.is_active" color="positive" :label="form.is_active ? 'Aktif' : 'Nonaktif'" left-label />
          </div>
        </div>

        <div class="kr-dialog-actions">
          <q-btn flat label="Batal" v-close-popup />
          <q-btn type="submit" color="primary" text-color="white" :label="isEdit ? 'Simpan Perubahan' : 'Simpan Produk'" :loading="saving" />
        </div>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { productService } from 'src/services/api.service'
import { label } from 'src/utils/labels'
import { notify } from 'src/utils/notify'
import { useBusinessStore } from 'src/stores/business'
import CurrencyInput from 'src/components/shared/CurrencyInput.vue'

const props = defineProps({
  modelValue: Boolean,
  product: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'saved'])
const businessStore = useBusinessStore()
const saving = ref(false)
const isEdit = computed(() => Boolean(props.product?.id))

const catOptions = ['beverage', 'food', 'merchandise', 'other'].map((v) => ({ value: v, label: label(v) }))

const defaultForm = () => ({
  branch_id: businessStore.selectedBranchId || businessStore.availableBranches[0]?.id || null,
  name: '',
  category: 'beverage',
  price: 10000,
  stock: 20,
  track_stock: true,
  is_active: true
})

const form = reactive(defaultForm())

watch(
  () => [props.modelValue, props.product],
  ([open]) => {
    if (!open) return
    if (props.product) {
      Object.assign(form, {
        branch_id: props.product.branch_id || businessStore.selectedBranchId || businessStore.availableBranches[0]?.id || null,
        name: props.product.name,
        category: props.product.category || 'beverage',
        price: Number(props.product.price || 0),
        stock: Number(props.product.stock || 0),
        track_stock: Boolean(props.product.track_stock),
        is_active: props.product.is_active ?? true
      })
    } else {
      Object.assign(form, defaultForm())
    }
  }
)

async function submit() {
  saving.value = true
  const payload = {
    ...form,
    branch_id: businessStore.selectedBranchId || form.branch_id
  }
  try {
    if (isEdit.value) {
      await productService.update(props.product.id, payload)
      notify.success('Produk berhasil diperbarui.')
    } else {
      await productService.create(payload)
      notify.success('Produk berhasil ditambahkan.')
    }
    emit('update:modelValue', false)
    emit('saved')
  } finally {
    saving.value = false
  }
}
</script>
