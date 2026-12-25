<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 480px">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">Catat Pengeluaran Usaha</div>
          <div class="text-caption kr-text-secondary">Biaya operasional, listrik/air, stok kantin, atau perawatan</div>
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
          <q-input v-model="form.title" label="Keterangan Pengeluaran" outlined dense required />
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
              <CurrencyInput
                v-model="form.amount"
                label="Nominal (Rp)"
                outlined
                dense
                required
                :rules="[(v) => Number(String(v || '').replace(/\D/g, '')) >= 1 || 'Nominal wajib diisi']"
              />
            </div>
          </div>
          <div class="row q-col-gutter-sm">
            <div class="col-6">
              <q-input v-model="form.expense_date" type="date" label="Tanggal" outlined dense required />
            </div>
            <div class="col-6">
              <q-select
                v-model="form.payment_method"
                :options="payOptions"
                emit-value
                map-options
                label="Metode Bayar"
                outlined
                dense
              />
            </div>
          </div>
          <q-input v-model="form.notes" label="Catatan (opsional)" outlined dense />
        </div>

        <div class="kr-dialog-actions">
          <q-btn flat label="Batal" v-close-popup />
          <q-btn type="submit" color="primary" text-color="white" label="Simpan Pengeluaran" :loading="saving" />
        </div>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { expenseService } from 'src/services/api.service'
import { useBusinessStore } from 'src/stores/business'
import { label } from 'src/utils/labels'
import { notify } from 'src/utils/notify'
import CurrencyInput from 'src/components/shared/CurrencyInput.vue'

const props = defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue', 'saved'])
const businessStore = useBusinessStore()
const saving = ref(false)

const catOptions = ['operational', 'utilities', 'salary', 'maintenance', 'supplies', 'other'].map((v) => ({
  value: v,
  label: label(v)
}))
const payOptions = ['cash', 'transfer', 'qris', 'card', 'other'].map((v) => ({ value: v, label: label(v) }))

const defaultForm = () => ({
  branch_id: businessStore.availableBranches[0]?.id || null,
  category: 'operational',
  title: '',
  amount: 0,
  expense_date: new Date().toISOString().slice(0, 10),
  payment_method: 'cash',
  notes: ''
})

const form = reactive(defaultForm())

watch(
  () => props.modelValue,
  (open) => {
    if (open) Object.assign(form, defaultForm())
  }
)

async function submit() {
  saving.value = true
  try {
    await expenseService.create({
      ...form,
      branch_id: businessStore.selectedBranchId || form.branch_id
    })
    notify.success('Pengeluaran berhasil dicatat.')
    emit('update:modelValue', false)
    emit('saved')
  } finally {
    saving.value = false
  }
}
</script>
