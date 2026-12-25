<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 420px; width: 95vw">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">{{ isEdit ? 'Edit Kategori Olahraga' : 'Tambah Kategori Olahraga' }}</div>
          <div class="text-caption kr-text-secondary">Kategori generik untuk mengelompokkan layanan</div>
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
          <q-input v-model="form.name" label="Nama Olahraga (misal: Padel, Gym, Yoga)" outlined dense required />
          <q-input v-model="form.description" label="Deskripsi (opsional)" outlined dense type="textarea" rows="2" />
          <q-toggle v-if="isEdit" v-model="form.is_active" color="positive" label="Kategori Aktif" />
        </div>

        <div class="kr-dialog-actions">
          <q-btn flat label="Batal" v-close-popup />
          <q-btn type="submit" color="primary" text-color="white" label="Simpan" :loading="saving" />
        </div>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { notify } from 'src/utils/notify'
import { ref, reactive, computed, watch } from 'vue'
import { sportService } from 'src/services/api.service'
import { useBusinessStore } from 'src/stores/business'

const props = defineProps({
  modelValue: Boolean,
  sport: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'saved'])
const businessStore = useBusinessStore()
const saving = ref(false)
const isEdit = computed(() => Boolean(props.sport?.id))
const form = reactive({ branch_id: null, name: '', description: '', is_active: true })

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    if (props.sport) {
      form.branch_id = props.sport.branch_id || businessStore.selectedBranchId || businessStore.availableBranches[0]?.id || null
      form.name = props.sport.name || ''
      form.description = props.sport.description || ''
      form.is_active = Boolean(props.sport.is_active)
    } else {
      form.branch_id = businessStore.selectedBranchId || businessStore.availableBranches[0]?.id || null
      form.name = ''
      form.description = ''
      form.is_active = true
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
      await sportService.update(props.sport.id, payload)
      notify.success('Kategori olahraga diperbarui.')
    } else {
      await sportService.create(payload)
      notify.success('Kategori olahraga ditambahkan.')
    }
    emit('update:modelValue', false)
    emit('saved')
  } finally {
    saving.value = false
  }
}
</script>
