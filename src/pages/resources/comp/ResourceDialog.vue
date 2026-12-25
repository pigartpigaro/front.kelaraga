<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="max-width: 460px; width: 95vw">
      <div class="kr-dialog-header">
        <div>
          <div class="text-h6 text-weight-bold">{{ isEdit ? 'Edit Fasilitas' : 'Tambah Fasilitas' }}</div>
          <div class="text-caption kr-text-secondary">Lapangan, studio, atau area latihan per cabang</div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </div>

      <q-form @submit.prevent="submit">
        <div class="kr-dialog-body q-gutter-y-md">
          <q-select
            v-if="!isEdit && !businessStore.selectedBranchId"
            v-model="form.branch_id"
            :options="businessStore.availableBranches.map((b) => ({ label: b.name, value: b.id }))"
            emit-value
            map-options
            label="Cabang"
            outlined
            dense
            required
          />
          <q-select
            v-model="form.sport_id"
            :options="sportOptions"
            emit-value
            map-options
            label="Kategori Olahraga"
            outlined
            dense
            required
          />
          <q-input v-model="form.name" label="Nama Fasilitas (misal: Lapangan 1, Studio A)" outlined dense required />
          <q-select
            v-model="form.resource_type"
            :options="typeOptions"
            emit-value
            map-options
            label="Jenis Fasilitas"
            outlined
            dense
          />
          <q-select
            v-if="isEdit"
            v-model="form.status"
            :options="statusOptions"
            emit-value
            map-options
            label="Status Fasilitas"
            outlined
            dense
          />
          <q-input v-model="form.description" label="Keterangan (opsional)" outlined dense type="textarea" rows="2" />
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
import { resourceService, sportService } from 'src/services/api.service'
import { label } from 'src/utils/labels'
import { useBusinessStore } from 'src/stores/business'

const props = defineProps({
  modelValue: Boolean,
  resource: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'saved'])
const businessStore = useBusinessStore()
const saving = ref(false)
const sports = ref([])
const isEdit = computed(() => Boolean(props.resource?.id))

const sportOptions = computed(() => {
  const bid = businessStore.selectedBranchId || form.branch_id
  return sports.value
    .filter((sp) => !bid || !sp.branch_id || Number(sp.branch_id) === Number(bid))
    .map((sp) => ({ label: sp.name, value: sp.id }))
})

const typeOptions = ['court', 'studio', 'gym_area', 'pool', 'room', 'other'].map((v) => ({
  value: v,
  label: label(v)
}))

const statusOptions = [
  { value: 'available', label: 'Aktif / Tersedia' },
  { value: 'maintenance', label: 'Perawatan (Maintenance)' },
  { value: 'inactive', label: 'Nonaktif' }
]

const form = reactive({
  branch_id: null,
  sport_id: null,
  name: '',
  resource_type: 'court',
  status: 'available',
  description: ''
})

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    const { data } = await sportService.list({ active_only: 1 })
    sports.value = data.data || []

    if (props.resource) {
      form.branch_id = props.resource.branch_id
      form.sport_id = props.resource.sport_id || sportOptions.value[0]?.value || null
      form.name = props.resource.name || ''
      form.resource_type = props.resource.resource_type || 'court'
      form.status = props.resource.status || 'available'
      form.description = props.resource.description || ''
    } else {
      form.branch_id = businessStore.selectedBranchId || businessStore.availableBranches[0]?.id || null
      form.sport_id = sportOptions.value[0]?.value || null
      form.name = ''
      form.resource_type = 'court'
      form.status = 'available'
      form.description = ''
    }
  }
)

async function submit() {
  saving.value = true
  try {
    if (isEdit.value) {
      await resourceService.update(props.resource.id, {
        sport_id: form.sport_id,
        name: form.name,
        resource_type: form.resource_type,
        status: form.status,
        description: form.description || null
      })
      notify.success('Fasilitas diperbarui.')
    } else {
      await resourceService.create({
        branch_id: businessStore.selectedBranchId || form.branch_id,
        sport_id: form.sport_id,
        name: form.name,
        resource_type: form.resource_type,
        status: 'available',
        description: form.description || null
      })
      notify.success('Fasilitas ditambahkan.')
    }
    emit('update:modelValue', false)
    emit('saved')
  } finally {
    saving.value = false
  }
}
</script>
