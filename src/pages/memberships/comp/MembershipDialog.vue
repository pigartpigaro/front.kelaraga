<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 460px">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">Aktifkan Membership</div>
          <div class="text-caption kr-text-secondary">Pasangkan paket ke pelanggan secara langsung</div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </div>

      <q-form @submit.prevent="submit">
        <div class="kr-dialog-body q-gutter-y-md">
          <q-select
            v-model="form.customer_id"
            :options="customers.map((c) => ({ label: c.customer?.full_name, value: c.customer_id }))"
            emit-value
            map-options
            label="Pilih Pelanggan"
            outlined
            dense
            required
          />
          <q-select
            v-model="form.package_id"
            :options="packages.map((p) => ({ label: `${p.name} (Rp ${Number(p.price).toLocaleString('id-ID')})`, value: p.id }))"
            emit-value
            map-options
            label="Pilih Paket"
            outlined
            dense
            required
          />
        </div>

        <div class="kr-dialog-actions">
          <q-btn flat label="Batal" v-close-popup />
          <q-btn type="submit" color="primary" text-color="white" label="Aktifkan" :loading="saving" />
        </div>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { customerService, membershipService } from 'src/services/api.service'
import { notify } from 'src/utils/notify'

const props = defineProps({
  modelValue: Boolean,
  packages: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:modelValue', 'saved'])
const saving = ref(false)
const customers = ref([])
const form = reactive({ customer_id: null, package_id: null })

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    form.customer_id = null
    form.package_id = null
    const { data } = await customerService.list({ per_page: 100 })
    customers.value = data.data.data || []
  }
)

async function submit() {
  saving.value = true
  try {
    await membershipService.create(form)
    notify.success('Membership berhasil diaktifkan.')
    emit('update:modelValue', false)
    emit('saved')
  } finally {
    saving.value = false
  }
}
</script>
